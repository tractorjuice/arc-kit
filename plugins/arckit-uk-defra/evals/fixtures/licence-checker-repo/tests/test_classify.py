from src.classify import classify


class Fake:
    def complete(self, prompt):
        return "Felling\n"


def test_classify_returns_lower_case():
    assert classify("Fell three oaks", Fake()) == "felling"
