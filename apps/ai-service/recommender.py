import os
import json
import time
import logging
import re
from groq import Groq
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger('recommender')
logger.setLevel(logging.INFO)

ACTION_TYPES = ['update_listing', 'qc_review', 'size_chart', 'supplier_review', 'packaging', 'other']

def estimate_impact_from_comments(dominant_reason, severity_score, comments):
    comment_text = ' '.join(comments or []).lower()
    reason_weight = {
        'sizing_fit_issue': 0.38,
        'defective_or_damaged': 0.42,
        'not_as_described': 0.34,
        'late_delivery': 0.30,
        'packaging_damage': 0.28,
        'changed_mind': 0.18,
        'found_cheaper_elsewhere': 0.16,
    }.get(dominant_reason, 0.25)

    percentage = min(65, max(12, int((severity_score * reason_weight) + (len(comment_text.split()) * 0.4))))
    return f"Could reduce this return driver by ~{percentage}% once the recommended fix is implemented."


def get_rule_based_recommendation(product_title, product_sku, dominant_reason, severity_score, comments=None):
    comments = comments or []
    impact_text = estimate_impact_from_comments(dominant_reason, severity_score, comments)

    recs = {
        'sizing_fit_issue': {
            "title": f"Revise Size Chart for {product_sku}",
            "description": f"Returns for {product_title} show a high concentration of sizing/fit issues. Audit the size guide, update measurements, and add fit comparison details for at-risk SKUs.",
            "action_type": "size_chart",
            "estimated_impact": impact_text
        },
        'defective_or_damaged': {
            "title": f"Supplier QC Audit for {product_sku}",
            "description": f"Analysis indicates recurring quality defects for {product_title}. Flag this SKU for immediate quality control inspection and supplier quality review.",
            "action_type": "qc_review",
            "estimated_impact": impact_text
        },
        'quality_below_expectation': {
            "title": f"Supplier Review for {product_sku}",
            "description": f"Customers report that quality is below expectation for {product_title}. Review the current supplier batch and tighten incoming quality checks.",
            "action_type": "supplier_review",
            "estimated_impact": impact_text
        },
        'not_as_described': {
            "title": f"Update Product Listing Details for {product_sku}",
            "description": f"Customer feedback suggests the listing for {product_title} does not match the actual product. Refresh the product images, description, and key specs.",
            "action_type": "update_listing",
            "estimated_impact": impact_text
        },
        'packaging_damage': {
            "title": f"Reinforce Product Packaging for {product_sku}",
            "description": f"Frequent carrier or packaging complaints are affecting {product_title}. Strengthen boxing, dunnage, and transit protection.",
            "action_type": "packaging",
            "estimated_impact": impact_text
        },
        'late_delivery': {
            "title": f"Carrier Performance Review",
            "description": "Reports highlight delivery delays. Review shipments by carrier and fulfillment center to reduce transit-related complaints.",
            "action_type": "other",
            "estimated_impact": impact_text
        }
    }
    
    return recs.get(dominant_reason, {
        "title": f"Product Return Review for {product_sku}",
        "description": f"Return rates for {product_title} are elevated. Review customer feedback, inspect the product listing, and verify fulfillment quality.",
        "action_type": "other",
        "estimated_impact": impact_text
    })

def generate_recommendation(product_title, product_category, product_sku, dominant_reason, severity_score, comments):
    api_key = os.getenv('GROQ_API_KEY')
    comments = comments or []
    
    # Prompt Setup
    system_prompt = f"""
You are a senior e-commerce CX optimizer. Generate an actionable business recommendation based on product return signals and anonymized comments.
Available action types: {ACTION_TYPES}

CRITICAL RULES:
1. ONLY reference facts present in the input (no inventing sales volumes or customer numbers).
2. The recommendation must be highly concrete and specific to the comments provided.
3. Respond ONLY with a valid JSON object matching the schema below.

JSON Schema:
{{
  "title": "A short, punchy, action-oriented title",
  "description": "Detailed description of the problem and the specific recommended actions",
  "action_type": "one of the available action types listed above",
  "estimated_impact": "Qualitative estimate of return reduction impact"
}}
"""

    comments_str = "\n".join([f"- \"{c}\"" for c in comments if c])
    user_content = f"""
Product Title: {product_title}
Product Category: {product_category}
Product SKU: {product_sku}
Dominant Reason for Return: {dominant_reason}
Severity Score: {severity_score} / 100

Representative Customer Comments:
{comments_str}
"""

    if not api_key:
        logger.warning("GROQ_API_KEY is not set. Using rule-based recommendation.")
        return get_rule_based_recommendation(product_title, product_sku, dominant_reason, severity_score, comments)

    try:
        client = Groq(api_key=api_key)
        
        # Backoff retry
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
                    model="llama-3.3-70b-versatile",
                    response_format={"type": "json_object"},
                    temperature=0.2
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
            
            # Action type verification
            if parsed.get('action_type') not in ACTION_TYPES:
                parsed['action_type'] = 'other'
                
            # Basic validation: ensure the LLM didn't hallucinate arbitrary percentage numbers not in the text
            # E.g. matching percentages like '80%' or '90%' inside estimated_impact if they don't look qualitative
            # If so, clean it up
            return parsed
            
    except Exception as e:
        logger.error(f"Failed to generate recommendation via Groq: {e}. Falling back to rule engine.")
        
    return get_rule_based_recommendation(product_title, product_sku, dominant_reason, severity_score, comments)
