# Contribuindo para o FastMind

Primeiramente, obrigado por considerar contribuir para o FastMind! É graças a pessoas como você que podemos tornar o FastMind um aplicativo ainda melhor.

## Como Contribuir

### Reportando Bugs

1. Verifique se o bug já não foi reportado buscando nas [Issues](https://github.com/seu-usuario/fastmind/issues)
2. Se não encontrar uma issue aberta para o problema, [crie uma nova](https://github.com/seu-usuario/fastmind/issues/new)

### Sugerindo Melhorias

1. Crie uma issue detalhando sua sugestão
2. Explique por que essa melhoria seria útil para a maioria dos usuários
3. Forneça exemplos de como essa melhoria funcionaria

### Pull Requests

1. Fork o repositório
2. Crie um branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Faça suas alterações
4. Certifique-se de que os testes passam
5. Commit suas mudanças (`git commit -m 'feat: Add some AmazingFeature'`)
6. Push para o branch (`git push origin feature/AmazingFeature`)
7. Abra um Pull Request

## Padrões de Código

### Commits

Seguimos o padrão [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` para novas features
- `fix:` para correção de bugs
- `docs:` para alterações na documentação
- `style:` para formatação de código
- `refactor:` para refatorações
- `test:` para adição/modificação de testes
- `chore:` para tarefas de manutenção

### Estilo de Código

- **Backend:** Seguimos o guia de estilo do ESLint/Prettier
- **Frontend:** Seguimos o guia de estilo do Flutter/Dart

## Testes

- Garanta que todos os testes passem antes de submeter um PR
- Adicione testes para novas funcionalidades
- Mantenha a cobertura de testes acima de 80%

## Internacionalização (i18n)

- Todas as strings devem ser externalizadas
- Use os arquivos de tradução apropriados em `/frontend/lib/l10n` e `/backend/locales`
- Suporte todos os idiomas listados na documentação

## Segurança

- Não commit tokens ou senhas
- Reporte vulnerabilidades de segurança diretamente para os mantenedores
- Siga as boas práticas de segurança do OWASP

## Dúvidas

Se tiver dúvidas sobre como contribuir, sinta-se à vontade para criar uma issue para discussão.
