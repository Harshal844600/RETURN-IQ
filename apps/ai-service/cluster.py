import numpy as np
import logging
from sklearn.cluster import DBSCAN

logger = logging.getLogger('cluster')
logger.setLevel(logging.INFO)
if not logger.handlers:
    handler = logging.StreamHandler()
    formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
    handler.setFormatter(formatter)
    logger.addHandler(handler)

# Load sentence transformers with fallback
try:
    from sentence_transformers import SentenceTransformer
    logger.info("Initializing SentenceTransformer 'all-MiniLM-L6-v2'...")
    model = SentenceTransformer('all-MiniLM-L6-v2')
    logger.info("SentenceTransformer loaded successfully.")
except Exception as e:
    logger.warning(f"Could not load SentenceTransformer: {e}. Using deterministic tf-idf style vector fallback.")
    model = None

def get_embedding(text):
    if not text or not isinstance(text, str):
        return [0.0] * 384
        
    if model is not None:
        try:
            emb = model.encode(text)
            return emb.tolist()
        except Exception as e:
            logger.error(f"Error generating embedding: {e}")
            
    # Mock fallback embedding (reproducible unit vector of size 384)
    vector = np.zeros(384)
    text_lower = text.lower()
    
    # Fill based on character occurrences to get semantic-like patterns for mock testing
    for i, char in enumerate(text_lower):
        idx = (ord(char) * (i + 1)) % 384
        vector[idx] += 1.0
        
    # Inject words patterns
    words = text_lower.split()
    for w in words:
        w_hash = sum(ord(c) for c in w)
        vector[w_hash % 384] += 2.0
        
    # Normalize to unit vector
    norm = np.linalg.norm(vector)
    if norm > 0:
        vector = vector / norm
    return vector.tolist()

def cluster_comments(comments_data, threshold=0.4):
    """
    Groups comments semantically. 
    comments_data is a list of dicts: [{'id': str, 'comment': str}]
    Returns grouped comments with cluster labels.
    """
    if len(comments_data) == 0:
        return []
        
    if len(comments_data) == 1:
        return [{**comments_data[0], 'cluster_id': 0, 'cluster_label': 'Single feedback'}]

    # Generate embeddings
    embeddings = []
    valid_data = []
    for item in comments_data:
        comment = item.get('comment', '')
        if comment and len(comment.strip()) > 3:
            embeddings.append(get_embedding(comment))
            valid_data.append(item)
            
    if not embeddings:
        return []

    X = np.array(embeddings)
    
    # Run DBSCAN (cosine metric)
    # Cosine distance = 1 - cosine_similarity
    try:
        db = DBSCAN(eps=threshold, min_samples=2, metric='cosine')
        labels = db.fit_predict(X)
    except Exception as e:
        logger.error(f"Clustering error: {e}. Grouping all as single cluster.")
        labels = np.zeros(len(X))

    # Compile results
    results = []
    for idx, item in enumerate(valid_data):
        cluster_id = int(labels[idx])
        
        # Label generation
        if cluster_id == -1:
            label = "Miscellaneous feedback"
        else:
            # Pick a short keyword phrase from the cluster comments as the label
            label = f"Pattern Cluster #{cluster_id + 1}"
            
        results.append({
            **item,
            'cluster_id': cluster_id,
            'cluster_label': label
        })
        
    return results
