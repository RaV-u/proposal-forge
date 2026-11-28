# Security / Безопасность

ProposalForge runs entirely in the browser. Passwords are hashed with PBKDF2 + salt and are never sent anywhere; proposals stay in `localStorage`. There is no server in this repository.

If you find a real issue, report it privately through **Security → Report a vulnerability** on the GitHub repository. Please do not open a public issue with exploit details.

Supported versions: latest release (`1.3.x`). Older tags are not patched.

Что проверять: ввод экранируется перед вставкой в документ, данные не уходят с устройства. Найденную уязвимость отправляйте через **Security → Report a vulnerability** в репозитории, а не в публичный issue.

Поддерживается последняя версия (`1.3.x`).
