# FastMind: Jejum Intermitente Inteligente

FastMind é um aplicativo de gerenciamento de jejum intermitente com IA personalizada que oferece protocolos inteligentes, monitoramento de jejum, receitas locais, gamificação e recursos premium.

## Estrutura do Projeto

- `/frontend` - Aplicativo Flutter
- `/backend` - API Node.js/Express com TypeScript
- `/infra` - Configurações Terraform para infraestrutura

## Requisitos

### Backend
- Node.js >= 18
- TypeScript
- Firebase Admin SDK
- Redis
- Docker

### Frontend
- Flutter >= 3.0
- Dart >= 3.0
- Android Studio / Xcode

### Infraestrutura
- Terraform >= 1.0
- Google Cloud SDK
- Firebase CLI

## Setup de Desenvolvimento

1. Clone o repositório
```bash
git clone https://github.com/seu-usuario/fastmind.git
cd fastmind
```

2. Backend
```bash
cd backend
npm install
npm run dev
```

3. Frontend
```bash
cd frontend
flutter pub get
flutter run
```

4. Infraestrutura
```bash
cd infra
terraform init
terraform plan
```

## Linguagens Suportadas

- Inglês (US)
- Português (BR)
- Espanhol
- Francês
- Italiano
- Alemão
- Hindi (Índia)
- Mandarim (Simplificado)
- Cantonês
- Russo
- Japonês

## Contribuindo

Por favor, leia [CONTRIBUTING.md](CONTRIBUTING.md) para detalhes sobre nosso código de conduta e processo de submissão de Pull Requests.

## Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.
