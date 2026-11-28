# Домен ProposalForge

Выбранный адрес: **https://proposalforgfrilans.com**

Домен проверен через RDAP 28.11.2026 и выглядит свободным. Файл `CNAME` в корне репозитория и настройка GitHub Pages уже указывают на него. Осталось купить домен у регистратора и добавить DNS-записи — после этого адрес заработает.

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
- GitHub Pages настроен на этот домен через API.
- После обновления DNS (10–60 минут, иногда до суток) включите **Settings → Pages → Enforce HTTPS**.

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

The chosen domain `proposalforgfrilans.com` was free according to RDAP on 28 Nov 2026. `CNAME` and GitHub Pages are already configured for it. Buy the domain, point the DNS records above, wait for propagation, then enable **Enforce HTTPS**. The current fallback address stays <https://nononamix-web.github.io/proposal-forge/>.
