---
title: Tokenization and Static Embeddings
part: classical
date: 2026-12-12
summary: Byte-Pair Encoding, subword tradeoffs, and Skip-gram with Negative Sampling as shifted PMI factorization.
---

## Subword tokenization

Word vocabularies grow rapidly on morphologically rich languages and break on unseen words. Character models remove `<UNK>`, but make sequences 4 to 6 times longer, which increases attention cost quadratically.

| Method | Vocabulary construction | Segmentation | Examples |
|---|---|---|---|
| **BPE** | Greedily merge the most frequent adjacent pair | Replay learned merge rules in order | GPT-2/4, LLaMA |
| **WordPiece** | Merge pair maximizing $\text{freq}(ab)/(\text{freq}(a)\text{freq}(b))$ | Longest-prefix greedy match | BERT, Electra |
| **Unigram LM** | Prune tokens with smallest log-likelihood loss | Viterbi decoding | T5, mBART |

## Word2Vec and shifted PMI

Skip-gram with Negative Sampling (SGNS) trains target vectors $v_w$ and context vectors $u_c$ by separating real co-occurring pairs $(w, c)$ from $k$ negative samples drawn from $P_n(w) \propto \operatorname{count}(w)^{3/4}$:

$$
\mathcal{L}_{\text{SGNS}}(w, c) = -\log \sigma(u_c^T v_w) - \sum_{i=1}^{k} \mathbb{E}_{c_i \sim P_n}\!\left[\log \sigma(-u_{c_i}^T v_w)\right].
$$

> **Remark (Levy and Goldberg, 2014).** At the optimum, $v_w^T u_c = \operatorname{PMI}(w, c) - \log k$. SGNS implicitly solves a low-rank factorization of the shifted PMI matrix.
