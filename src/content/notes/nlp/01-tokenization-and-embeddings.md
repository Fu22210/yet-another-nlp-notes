---
title: "Токенизация (BPE) и статические эмбеддинги"
course: nlp
order: 1
status: wip
updated: 2026-12-11
summary: "Почему подслова лучше слов и символов, как работает Byte-Pair Encoding и как Word2Vec связан с факторизацией PMI-матрицы."
tags: ["bpe", "tokenization", "word2vec", "pmi"]
---

## Зачем нужна подсловная токенизация

У наивных способов разбиения текста есть понятные крайности:
- **По словам:** огромный словарь (сотни тысяч форм, особенно в русском языке с падежами и окончаниями) и проблема неизвестных слов `<UNK>`.
- **По символам:** маленький словарь, нет `<UNK>`, но последовательности становятся в 4–6 раз длиннее — для трансформера с квадратичным вниманием $O(T^2)$ это дорого.

Компромисс — **подсловные токенизаторы** (BPE, WordPiece, Unigram LM): частые слова остаются целыми токенами, а редкие распадаются на знакомые куски.

## Byte-Pair Encoding (BPE)

Алгоритм обучения словаря размера $V$:
1. Инициализируем словарь базовыми символами (или 256 байтами в **Byte-level BPE**, как в GPT-2/3/4 — тогда `<UNK>` вообще невозможен).
2. Подсчитываем частоты всех соседних пар токенов в корпусе.
3. Находим самую частую пару $(a, b)$ и добавляем новый токен $ab$ в словарь, заменяя все вхождения пары в корпусе.
4. Повторяем шаги 2–3, пока размер словаря не достигнет $V$.

```python
from collections import Counter

def get_pair_stats(vocab: dict[tuple[str, ...], int]) -> Counter:
    pairs = Counter()
    for word, freq in vocab.items():
        for a, b in zip(word, word[1:]):
            pairs[(a, b)] += freq
    return pairs

def merge_pair(pair: tuple[str, str], vocab: dict[tuple[str, ...], int]) -> dict[tuple[str, ...], int]:
    merged_token = "".join(pair)
    new_vocab = {}
    for word, freq in vocab.items():
        out, i = [], 0
        while i < len(word):
            if i < len(word) - 1 and (word[i], word[i + 1]) == pair:
                out.append(merged_token)
                i += 2
            else:
                out.append(word[i])
                i += 1
        new_vocab[tuple(out)] = freq
    return new_vocab
```

## Word2Vec (Skip-gram with Negative Sampling)

Цель Skip-gram — по центральному слову $w$ предсказать слова контекста $c$ в окне радиуса $L$. Считать полный softmax по всему словарю $V$ на каждом шаге слишком дорого, поэтому используют **Negative Sampling (SGNS)**:

$$
\mathcal{L}_{\text{SGNS}}(w, c) = -\log \sigma(u_c^T v_w) - \sum_{i=1}^{k} \mathbb{E}_{c_i \sim P_n}\!\left[\log \sigma(-u_{c_i}^T v_w)\right],
$$

где $v_w$ — вектор центрального слова, $u_c$ — контекстный вектор, а $P_n(w) \propto \operatorname{count}(w)^{3/4}$ — сглаженное униграммное распределение (степень $3/4$ поднимает вероятность редких слов).

> [!intuition] Связь с матричным анализом (Levy & Goldberg, 2014)
> Оказывается, SGNS неявно факторизует матрицу сдвинутой взаимной информации (Shifted PMI):
>
> $$
> v_w^T u_c \approx \operatorname{PMI}(w, c) - \log k = \log \frac{P(w, c)}{P(w) P(c)} - \log k.
> $$
>
> То есть «нейросетевой» Word2Vec решает задачу, очень близкую к [усечённому SVD](/matrices/01-svd-and-low-rank/) матрицы совместных встречаемостей.

## Что дальше

Статические эмбеддинги дают один и тот же вектор слову «ключ» в любом контексте. Чтобы векторы зависели от окружения, переходим к [Scaled Dot-Product Attention](/nlp/02-scaled-dot-product-attention/).
