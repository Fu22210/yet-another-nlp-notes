---
title: Tokenization and Subword Units
date: 2026-12-11
summary: Word vs. character tradeoffs, Byte-Pair Encoding, and Word2Vec Skip-gram as shifted PMI factorization.
---

## Subword tokenization

Word-level vocabularies blow up on morphologically rich languages and fail on out-of-vocabulary words. Character-level models eliminate `<UNK>` tokens, but sequences become 4 to 6 times longer, which makes $O(T^2)$ attention expensive.

Subword algorithms keep frequent words intact and split rare words into smaller units.

| Method | Merge / pruning rule | Inference segmentation | Examples |
|---|---|---|---|
| **BPE** | Greedily merge the most frequent adjacent pair | Replay learned merge rules in order | GPT-2/4, LLaMA, RoBERTa |
| **WordPiece** | Merge pair maximizing $\text{freq}(ab) / (\text{freq}(a)\text{freq}(b))$ | Greedy longest-prefix match | BERT, Electra |
| **Unigram LM** | Prune tokens with smallest log-likelihood drop | Viterbi most probable split | T5, mBART |

## Byte-Pair Encoding (BPE)

Starting from a base vocabulary (usually 256 raw UTF-8 bytes in byte-level BPE, so `<UNK>` cannot occur):

1. Count all adjacent token pairs across the training corpus.
2. Merge the most frequent pair $(a, b)$ into a new symbol $ab$ and add it to the vocabulary.
3. Repeat until the vocabulary reaches target size $V$.

```python
from collections import Counter

def count_pairs(vocab: dict[tuple[str, ...], int]) -> Counter:
    pairs = Counter()
    for word, freq in vocab.items():
        for a, b in zip(word, word[1:]):
            pairs[(a, b)] += freq
    return pairs
```

## Static embeddings and shifted PMI

Skip-gram with Negative Sampling (SGNS) trains word vectors $v_w$ and context vectors $u_c$ by distinguishing real co-occurring pairs $(w, c)$ from $k$ noise samples drawn from $P_n(w) \propto \operatorname{count}(w)^{3/4}$:

$$
\mathcal{L}_{\text{SGNS}}(w, c) = -\log \sigma(u_c^T v_w) - \sum_{i=1}^{k} \mathbb{E}_{c_i \sim P_n}\!\left[\log \sigma(-u_{c_i}^T v_w)\right].
$$

> **Remark (Levy and Goldberg, 2014).** Setting the derivative with respect to $v_w^T u_c$ to zero shows that SGNS implicitly factorizes a shifted pointwise mutual information matrix: $v_w^T u_c = \operatorname{PMI}(w, c) - \log k$.

Because static embeddings assign one fixed vector per token regardless of context, modern NLP models contextualize representations with [attention](#02-attention).
