"""Classify a licence application. Synthetic evaluation fixture."""

LICENCE_TYPES = ["felling", "abstraction", "waste", "species"]


def classify(text: str, client) -> str:
    prompt = f"Classify this licence application into one of {LICENCE_TYPES}:\n\n{text}"
    reply = client.complete(prompt)
    return reply.strip().lower()
