# 🐾 PataFeliz - Estrutura do Projeto

## 📁 Organização de Arquivos

O projeto foi reorganizado de forma modular e bem estruturada:

```
Site petshop/
├── petshop.html          # Arquivo HTML principal (apenas estrutura)
├── css/
│   └── styles.css        # Todos os estilos CSS
├── js/
│   ├── script.js         # Lógica da parte pública (serviços, agendamentos)
│   └── admin.js          # Lógica da área administrativa
└── README.md             # Este arquivo
```

## 📄 Detalhes dos Arquivos

### 1. **petshop.html** (Arquivo Principal)
- Contém apenas a estrutura HTML
- Referencia o CSS via `<link href="css/styles.css">`
- Carrega os scripts no final: `<script src="js/script.js"></script>` e `<script src="js/admin.js"></script>`

### 2. **css/styles.css** (Estilos)
- Todas as variáveis CSS (cores, sombras, etc.)
- Estilos da navegação e páginas públicas
- Estilos da interface administrativa
- Estilos responsivos
- Utilitários CSS (classes helper)

### 3. **js/script.js** (Lógica Pública)
Contém:
- **STATE**: Gerenciamento de estado global (serviços, agendamentos, etc.)
- **NAVIGATION**: Funções de navegação entre páginas
- **PUBLIC SIDE**: Lógica de serviços e agendamentos
- **BOOKINGS**: Funções de busca e visualização de agendamentos
- **MODAL/TOAST**: Componentes de notificações
- **UTILITIES**: Funções auxiliares (formatação de datas, etc.)

### 4. **js/admin.js** (Lógica Administrativa)
Contém:
- **ADM LOGIN**: Autenticação da área administrativa
- **ADM TABS**: Controlador principal de abas
- **DASHBOARD**: Estatísticas e resumo
- **BOOKINGS ADM**: Gerenciamento de agendamentos
- **SERVICES**: CRUD de serviços
- **TIME SLOTS**: Gerenciamento de horários disponíveis
- **CONFIG**: Configurações do petshop

## 🚀 Como Funciona

1. **HTML carrega CSS e JS** - Ao abrir `petshop.html`, o navegador carrega:
   - O arquivo CSS para estilos
   - `script.js` com lógica pública
   - `admin.js` com lógica administrativa

2. **State compartilhado** - O estado é mantido em um objeto global `state` que pode ser acessado por ambos os scripts

3. **localStorage** - Os dados são persistidos no navegador via `saveState()` e `loadState()`

## 📊 Fluxo de Dados

```
petshop.html (estrutura)
    ↓
css/styles.css (estilo)
    ↓
js/script.js (lógica pública)
    ↓
js/admin.js (lógica admin)
    ↓
localStorage (persistência)
```

## 👤 Credenciais Padrão

- **Usuário**: admin
- **Senha**: petshop123

## 🔧 Manutenção

Se você precisar adicionar novos estilos:
→ Adicione em `css/styles.css`

Se precisar adicionar nova lógica pública:
→ Adicione em `js/script.js`

Se precisar adicionar nova funcionalidade administrativa:
→ Adicione em `js/admin.js`

Se precisar adicionar novo elemento HTML:
→ Adicione em `petshop.html` na seção apropriada

## ✨ Vantagens da Organização

✅ **Separação de Responsabilidades** - CSS, HTML e JS bem divididos
✅ **Fácil Manutenção** - Encontre o que precisa rapidamente
✅ **Escalabilidade** - Adicione novos recursos sem afetar outros
✅ **Limpeza** - HTML fica legível e sem bloat
✅ **Reutilização** - Componentes bem estruturados e reutilizáveis
