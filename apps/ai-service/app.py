import os
from flask import Flask, request, jsonify
from classifier import classify_return
from cluster import get_embedding, cluster_comments
from recommender import generate_recommendation
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
PORT = int(os.getenv('PORT', 5000))
SECRET_TOKEN = os.getenv('AI_SERVICE_SECRET', 'internal-webhook-secret-token')

def check_auth():
    auth_header = request.headers.get('Authorization')
    if not auth_header or not auth_header.startswith('Bearer '):
        return False
    token = auth_header.split(' ')[1]
    return token == SECRET_TOKEN

from concurrent.futures import ThreadPoolExecutor

executor = ThreadPoolExecutor(max_workers=10)

def _process_single_analysis(item):
    stated_reason = item.get('stated_reason', '')
    comment = item.get('comment', '')
    product_title = item.get('product_title', 'Unknown Product')
    product_category = item.get('product_category', 'General')
    product_sku = item.get('product_sku', 'SKU')
    
    analysis = classify_return(stated_reason, comment, product_title, product_category, product_sku)
    
    embedding = None
    if comment and len(comment.strip()) > 0:
        embedding = get_embedding(comment)
        
    analysis['comment_embedding'] = embedding
    if 'id' in item:
        analysis['id'] = item['id']
    return analysis

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "ok", "service": "ai-service"}), 200

@app.route('/api/v1/analyze', methods=['POST'])
def analyze():
    if not check_auth():
        return jsonify({"error": "Unauthorized"}), 401
        
    data = request.get_json() or {}
    analysis = _process_single_analysis(data)
    return jsonify(analysis), 200

@app.route('/api/v1/analyze-batch', methods=['POST'])
def analyze_batch():
    if not check_auth():
        return jsonify({"error": "Unauthorized"}), 401
        
    data = request.get_json() or {}
    items = data.get('items', [])
    if not items:
        return jsonify({"results": []}), 200
        
    # Execute batch in parallel with thread pool
    results = list(executor.map(_process_single_analysis, items))
    return jsonify({"results": results}), 200

@app.route('/api/v1/recommendation', methods=['POST'])
def recommendation():
    if not check_auth():
        return jsonify({"error": "Unauthorized"}), 401
        
    data = request.get_json() or {}
    product_title = data.get('product_title', '')
    product_category = data.get('product_category', '')
    product_sku = data.get('product_sku', '')
    dominant_reason = data.get('dominant_reason', '')
    severity_score = data.get('severity_score', 0.0)
    comments = data.get('comments', [])
    
    rec = generate_recommendation(product_title, product_category, product_sku, dominant_reason, severity_score, comments)
    return jsonify(rec), 200

@app.route('/api/v1/cluster', methods=['POST'])
def cluster():
    if not check_auth():
        return jsonify({"error": "Unauthorized"}), 401
        
    data = request.get_json() or {}
    comments_list = data.get('comments', [])
    threshold = float(data.get('threshold', 0.4))
    
    clustered = cluster_comments(comments_list, threshold=threshold)
    return jsonify({"clustered": clustered}), 200

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=PORT)
