# Домен ProposalForge

Выбранный адрес: **https://proposalforgfrilans.com**

Домен проверен через RDAP 28.11.2026 и выглядит свободным. Файл `CNAME` в корне репозитория уже подготовлен. Настройку GitHub Pages с кастомным доменом включаем после DNS — до этого запасной адрес `github.io` должен продолжать работать.

> RDAP показывает, что домен не зарегистрирован. Окончательно доступность подтвердит форма регистратора в момент покупки.

## Что сделать у регистратора

| Тип | Имя | Значение |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `nononamix-web.github.io` |

TTL можно оставить по умолчанию или поставить `3600`.

## Что уже сделано в GitHub

- В корне репозитория лежит `CNAME` со строкой `proposalforgfrilans.com`.
- GitHub Pages пока остаётся на `nononamix-web.github.io`, чтобы сайт не сломался до покупки домена.
- После покупки и обновления DNS (10–60 минут, иногда до суток) в GitHub откройте **Settings → Pages → Custom domain**, введите `proposalforgfrilans.com` и сохраните.
- Затем включите **Enforce HTTPS**. Скажите мне, когда DNS готов, — включу кастомный домен через API.

Проверить можно так:

```powershell
nslookup proposalforgfrilans.com
```

В ответе должны быть четыре IP `185.199.108–111.153`.

## Если домен перехватят до покупки

Свободные похожие варианты, проверенные в тот же день:

- `proposalforgefrilans.com`
- `proposal-forge-frilans.com`
- `proposalfrilans.com`
- `proposalforgeru.com`
- `pf-frilans.com`
- `kpfrilans.com`
- `frilanskp.com`

Если выберете другой, пересоздайте `CNAME`:

```powershell
powershell -ExecutionPolicy Bypass -File .\set-domain.ps1 -Domain "нужный-домен.com"
```

## English

The chosen domain `proposalforgfrilans.com` was free according to RDAP on 28 Nov 2026. The `CNAME` file is prepared, but GitHub Pages stays on `github.io` until DNS is live, so the current address keeps working. Buy the domain, point the DNS records above, wait for propagation, then set **Custom domain** in GitHub and enable **Enforce HTTPS**.
