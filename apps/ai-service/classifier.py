import os
import re
import json
import time
import logging
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger('classifier')
logger.setLevel(logging.INFO)
if not logger.handlers:
    handler = logging.StreamHandler()
    formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
    handler.setFormatter(formatter)
    logger.addHandler(handler)

# Taxonomy definition
TAXONOMY = [
    'defective_or_damaged', 'wrong_item_shipped', 'sizing_fit_issue', 'not_as_described',
    'changed_mind', 'found_cheaper_elsewhere', 'late_delivery', 'packaging_damage',
    'quality_below_expectation', 'duplicate_order', 'other'
]

# Simple rule-based classifier for fallback or mock mode
def rule_based_classify(stated_reason, comment, product_title=""):
    text = (comment or '').lower() + ' ' + (stated_reason or '').lower() + ' ' + (product_title or '').lower()
    
    # Defaults
    true_reason = 'other'
    subcategory = None
    sentiment = 'neutral'
    keywords = []
    
    # Sentiment simple detection
    if any(w in text for w in ['hate', 'broken', 'terrible', 'worst', 'disappointed', 'garbage', 'crap', 'useless', 'bad']):
        sentiment = 'negative'
    elif any(w in text for w in ['fine', 'okay', 'good', 'nothing wrong']):
        sentiment = 'neutral'
    elif comment:
        sentiment = 'negative' # returns usually carry negative sentiment

    # Keyword matching
    if any(w in text for w in ['small', 'large', 'tight', 'loose', 'fit', 'size', 'sizing', 'short', 'long', 'narrow', 'wide', 'waist', 'sleeves']):
        true_reason = 'sizing_fit_issue'
        if 'small' in text or 'tight' in text:
            subcategory = 'runs_small'
        elif 'large' in text or 'loose' in text:
            subcategory = 'runs_large'
        else:
            subcategory = 'incorrect_fit'
        keywords = [w for w in ['small', 'large', 'tight', 'loose', 'fit', 'size'] if w in text]
        
    elif any(w in text for w in ['broken', 'ripped', 'torn', 'damage', 'defect', 'faulty', 'failed', 'crack', 'dead', 'unravel', 'wash', 'button', 'zipper', 'tear', 'hole']):
        true_reason = 'defective_or_damaged'
        subcategory = 'broken_or_torn'
        keywords = [w for w in ['broken', 'zipper', 'unravel', 'torn', 'hole'] if w in text]
        
    elif any(w in text for w in ['wrong', 'different', 'instead', 'incorrect', 'received the', 'another item']):
        true_reason = 'wrong_item_shipped'
        subcategory = 'wrong_item'
        keywords = ['wrong_item']
        
    elif any(w in text for w in ['cheaper', 'price', 'amazon', 'deal', 'cost', 'expensive']):
        true_reason = 'found_cheaper_elsewhere'
        subcategory = 'price_comparison'
        keywords = ['price']
        
    elif any(w in text for w in ['pictured', 'cheap', 'scratchy', 'waterproof', 'leak', 'seep', 'description', 'advertised', 'expect', 'photo', 'color', 'fabric', 'materials']):
        true_reason = 'not_as_described'
        subcategory = 'mismatch_description'
        keywords = ['description_mismatch']
        
    elif any(w in text for w in ['late', 'delay', 'shipping', 'weeks', 'lost', 'transit', 'delivered']):
        true_reason = 'late_delivery'
        subcategory = 'delayed_delivery'
        keywords = ['delayed']
        
    elif any(w in text for w in ['box', 'packaging', 'crushed', 'smashed', 'dented']):
        true_reason = 'packaging_damage'
        subcategory = 'damaged_box'
        keywords = ['damaged_box']
        
    elif any(w in text for w in ['changed mind', "don't need", "no longer", "return", "decided"]):
        true_reason = 'changed_mind'
        subcategory = 'no_longer_needed'
        keywords = ['changed_mind']
        
    else:
        # Fall back to stated reason mapping
        mapped_reason = (stated_reason or '').lower().replace(' ', '_')
        for cat in TAXONOMY:
            if cat in mapped_reason:
                true_reason = cat
                break

    return {
        "true_reason_category": true_reason,
        "true_reason_subcategory": subcategory or "general",
        "sentiment": sentiment,
        "confidence": 0.70,
        "is_quality_defect": true_reason in ['defective_or_damaged', 'quality_below_expectation'],
        "is_sizing_issue": true_reason == 'sizing_fit_issue',
        "is_expectation_mismatch": true_reason in ['not_as_described', 'quality_below_expectation'],
        "is_shipping_issue": true_reason in ['late_delivery', 'packaging_damage'],
        "extracted_keywords": keywords,
        "model_used": "regex-fallback"
    }

def classify_return(stated_reason, comment, product_title, product_category, product_sku):
    api_key = os.getenv('GROQ_API_KEY')
    
    # Prompt Setup
    system_prompt = f"""
You are a senior analyst for ReturnIQ. Your task is to analyze an e-commerce product return and output structured JSON classification of the true reason for the return.
Available taxonomy categories: {TAXONOMY}

CRITICAL RULES:
1. The customer_stated_reason field may be inaccurate, lazy, or wrong (e.g. 'changed mind' when the real issue is a defect mentioned in the comment). Prioritize the free-text customer_comment as ground truth.
2. If the customer_comment is empty or short and uninformative, defer to the customer_stated_reason.
3. You must respond ONLY with a valid JSON object matching the following schema. No extra text.

JSON Schema:
{{
  "true_reason_category": "one of the available taxonomy categories",
  "true_reason_subcategory": "a short text defining the specific issue (e.g. 'runs_small', 'zipper_broke', 'leaks', 'color_mismatch')",
  "sentiment": "negative | neutral | mixed",
  "confidence": 0.0 to 1.0 (float),
  "is_quality_defect": true | false,
  "is_sizing_issue": true | false,
  "is_expectation_mismatch": true | false,
  "is_shipping_issue": true | false,
  "extracted_keywords": ["list", "of", "relevant", "short", "keyword", "phrases"]
}}
"""

    user_content = f"""
Product Title: {product_title}
Product Category: {product_category}
Product SKU: {product_sku}
Customer Stated Reason: {stated_reason}
Customer Comment: {comment}
"""

    if not api_key:
        logger.warning("GROQ_API_KEY is not set. Falling back to rule-based classifier.")
        return rule_based_classify(stated_reason, comment, product_title)

    try:
        client = Groq(api_key=api_key)
        
        # Exponential backoff retries
        max_retries = 2
        backoff = 1.0
        response = None
        
        for attempt in range(max_retries):
            try:
                response = client.chat.completions.create(
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_content}
                    ],
                    model="llama-3.1-8b-instant",
                    response_format={"type": "json_object"},
                    temperature=0.1
                )
                break
            except Exception as e:
                logger.warning(f"Groq API call attempt {attempt+1} failed: {e}")
                if attempt == max_retries - 1:
                    raise e
                time.sleep(backoff)
                backoff *= 2.0
                
        if response:
            raw_response = response.choices[0].message.content
            parsed = json.loads(raw_response)
            
            # Post-validation to guarantee category fits taxonomy
            if parsed.get('true_reason_category') not in TAXONOMY:
                parsed['true_reason_category'] = rule_based_classify(stated_reason, comment, product_title)['true_reason_category']
                
            parsed['model_used'] = 'llama-3.1-8b-instant'
            parsed['raw_llm_response'] = raw_response
            return parsed
            
    except Exception as e:
        logger.error(f"Failed to classify return using Groq: {e}. Falling back to rule-based engine.")
        
    return rule_based_classify(stated_reason, comment, product_title)
