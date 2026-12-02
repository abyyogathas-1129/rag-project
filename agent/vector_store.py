"""Step 4: save chunks in the Chroma vector database and search it."""

import chromadb

from config import CHROMA_PATH, COLLECTION_NAME


def get_collection():
    """Open the saved database in chroma_db/ (it is created if it doesn't exist yet)."""
    db = chromadb.PersistentClient(path=str(CHROMA_PATH))
    return db.get_or_create_collection(name=COLLECTION_NAME)


def save_chunks(collection, chunks, embeddings, source):
    """Replace everything in the collection with these chunks."""
    existing = collection.get(include=[])
    if existing["ids"]:
        collection.delete(ids=existing["ids"])

    collection.add(
        ids=[chunk["id"] for chunk in chunks],
        documents=[chunk["text"] for chunk in chunks],
        embeddings=embeddings,
        metadatas=[
            {"source": source, "page_start": chunk["page_start"], "page_end": chunk["page_end"]}
            for chunk in chunks
        ],
    )


def search(collection, query_embedding, n_results):
    """Return the closest chunks as a list of (text, metadata) pairs."""
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=n_results,
        include=["documents", "metadatas"],
    )
    return list(zip(results["documents"][0], results["metadatas"][0]))
