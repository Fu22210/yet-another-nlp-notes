---
title: "Матричное дифференцирование и дифференциалы"
course: matrices
order: 2
status: wip
updated: 2026-12-11
summary: "Как быстро и без путаницы с индексами брать градиенты скалярных функций по векторам и матрицам через первый дифференциал."
tags: ["calculus", "backprop", "gradients", "hessian"]
---

## Правило первого дифференциала

Главная причина ошибок в матричном дифференцировании — попытка расписывать суммы по индексам там, где достаточно перейти к дифференциалу и свернуть его в след $\operatorname{tr}(\cdot)$.

> [!definition] Идентификация градиента через след
> Для скалярной функции $f : \mathbb{R}^{m \times n} \to \mathbb{R}$ матрица градиента $\nabla_X f \in \mathbb{R}^{m \times n}$ однозначно определяется из тождества первого порядка:
>
> $$
> df = \langle \nabla_X f, dX \rangle_F = \operatorname{tr}\!\left((\nabla_X f)^T dX\right).
> $$
>
> В векторном частном случае ($x \in \mathbb{R}^n$): $df = (\nabla_x f)^T dx$.

У этого способа два плюса: размерность $\nabla_X f$ **автоматически совпадает** с размерностью $X$ (denominator layout), а цепочка дифференцирования работает почти как в одномерном анализе.

## Базовая шпаргалка

| Выражение $f$ | Дифференциал $df$ | Градиент |
|---|---|---|
| $a^T x$ | $a^T dx$ | $\nabla_x f = a$ |
| $x^T A x$ | $x^T (A + A^T) dx$ | $\nabla_x f = (A + A^T) x$ |
| $\|Ax - b\|_2^2$ | $2(Ax - b)^T A\, dx$ | $\nabla_x f = 2 A^T(Ax - b)$ |
| $\operatorname{tr}(A^T X)$ | $\operatorname{tr}(A^T dX)$ | $\nabla_X f = A$ |
| $\log \det X$ ($X \succ 0$) | $\operatorname{tr}(X^{-1} dX)$ | $\nabla_X f = (X^{-1})^T = X^{-1}$ |

Полезные матричные дифференциалы, которые стоит помнить наизусть:
- Произведение: $d(XY) = (dX)Y + X(dY)$.
- Обратная матрица (из $d(X^{-1}X) = 0$):
  $$
  d(X^{-1}) = -X^{-1} (dX) X^{-1}.
  $$
- Поэлементная функция $\sigma(Z)$: $d\sigma(Z) = \sigma'(Z) \odot dZ$.

## Backprop через линейный слой

Рассмотрим батч $X \in \mathbb{R}^{B \times d_{\text{in}}}$, веса $W \in \mathbb{R}^{d_{\text{in}} \times d_{\text{out}}}$ и выход $Y = X W \in \mathbb{R}^{B \times d_{\text{out}}}$. Пусть с верхнего слоя пришёл градиент $G = \nabla_Y \mathcal{L} \in \mathbb{R}^{B \times d_{\text{out}}}$.

Записываем дифференциал лосса:

$$
d\mathcal{L} = \operatorname{tr}(G^T dY) = \operatorname{tr}\!\left(G^T (dX \cdot W + X \cdot dW)\right).
$$

Пользуясь циклической перестановкой под следом $\operatorname{tr}(ABC) = \operatorname{tr}(CAB)$:

$$
d\mathcal{L} = \operatorname{tr}\!\left((W G^T)\, dX\right) + \operatorname{tr}\!\left((G^T X)\, dW\right) = \operatorname{tr}\!\left((G W^T)^T dX\right) + \operatorname{tr}\!\left((X^T G)^T dW\right).
$$

Считываем оба градиента мгновенно:

$$
\nabla_X \mathcal{L} = G W^T, \qquad \nabla_W \mathcal{L} = X^T G.
$$

> [!example] Проверка размерностей как страховка
> - $G \in \mathbb{R}^{B \times d_{\text{out}}}$, $W^T \in \mathbb{R}^{d_{\text{out}} \times d_{\text{in}}} \implies G W^T \in \mathbb{R}^{B \times d_{\text{in}}}$ (совпадает с $X$).
> - $X^T \in \mathbb{R}^{d_{\text{in}} \times B}$, $G \in \mathbb{R}^{B \times d_{\text{out}}} \implies X^T G \in \mathbb{R}^{d_{\text{in}} \times d_{\text{out}}}$ (совпадает с $W$).

## TODO дописать

- [ ] Дифференцирование softmax + cross-entropy в матричной форме.
- [ ] Вывод гессиана для логистической регрессии и связь с [анализом $L_2$-регуляризации](/cv/02-regularization-and-normalization/).
