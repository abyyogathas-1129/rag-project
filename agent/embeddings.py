"""Step 3: turn text into embeddings (lists of numbers) with Azure OpenAI."""

from config import EMBEDDING_MODEL


def get_embeddings(client, texts, batch_size=20):
    """Embed texts in small batches. Big batches download too slowly and the connection drops."""
    all_embeddings = []

    for start in range(0, len(texts), batch_size):
        batch = texts[start:start + batch_size]
        response = client.embeddings.create(model=EMBEDDING_MODEL, input=batch)

        ordered = sorted(response.data, key=lambda item: item.index)
        all_embeddings.extend(item.embedding for item in ordered)

        if len(texts) > batch_size:
            print(f"Embedded {len(all_embeddings)}/{len(texts)} chunks")

    return all_embeddings
