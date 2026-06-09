# Security Specification for Quality Beauty

## Data Invariants
1. **Configuração**: A configuração global deve ser única e protegida.
2. **Produtos**: Devem pertencer a uma categoria válida.
3. **Pedidos**: Todo pedido deve ter informações de contato válidas (nome e telefone) e um total não negativo.
4. **Histórico**: Informações técnicas de clientes são privadas e acessíveis apenas pelo admin.

## The "Dirty Dozen" Payloads (Attack Vectors)
1. **Settings Poisoning**: Attempt to overwrite `adminPassword` without authentication.
2. **Catalog Hijack**: Anonymous user trying to delete all products.
3. **Order Injection**: Creating an order with a negative total.
4. **Shadow Product**: Creating a product with a 1MB description to bloat storage.
5. **PII Leak**: Unauthorized user trying to list `clientes_historico`.
6. **Status Shortcut**: A user trying to set their own order status to `confirmed` without payment/admin review.
7. **Orphaned Product**: Creating a product with a `categoryId` that doesn't exist.
8. **Formula Theft**: Trying to read formulas from `clientes_historico` using a guessed ID.
9. **Fake Category**: Creating a category with a negative `order`.
10. **Admin Password Crack**: Attempting to brute-force or change the admin password field in `configuracoes`.
11. **Mass Delete**: Attempting to delete the `configuracoes/geral` document.
12. **Junk ID**: Creating a document with a very long string as ID.

## The Test Runner (Plan)
We will verify that:
- Public: `read` on settings/products/categories.
- Public: `create` on orders (with validation).
- Authenticated (Admin): `write` on everything.
- Authenticated (Admin): `read` on customer history and orders.

> *Note: Given the current implementation uses `signInAnonymously` for admin, we will treat any authenticated user as admin for write operations for now, but provide a path for hardening.*
