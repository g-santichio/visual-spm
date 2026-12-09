# visual-spm

Plugins do Claude que aplicam o padrão visual do **Supermercados Pague Menos** e do **LabSPM** em apresentações e relatórios.

Você descreve o que precisa, o Claude escolhe a identidade certa para o público e entrega um PowerPoint (`.pptx`) e uma versão HTML com a marca aplicada. Toda apresentação sai com **autor e data** e com o conteúdo em **português**.

## O que tem aqui

| Plugin | Para quem | O que faz |
|---|---|---|
| `spm-brand` | Colaboradores do Pague Menos | Monta apresentações e relatórios nas identidades Pague Menos, LabSPM e híbrida, e revisa materiais existentes |
| `spm-partner-brand` | Fornecedores e parceiros | Aplica as regras de uso da marca Pague Menos nas apresentações feitas para a empresa. Não contém material do LabSPM. |

## Os três modos

| Modo | Quando usar | Visual |
|---|---|---|
| **Pague Menos** (`pague-menos`) | O público é só do Pague Menos, ou a empresa está falando para fora (clientes, imprensa, fornecedores, eventos) | Pague Menos |
| **LabSPM** (`labspm`) | Do time para o time: retrospectivas, planejamento, tech talks | LabSPM |
| **Híbrido** (`hybrid`) | O LabSPM apresentando para outras áreas ou para a diretoria | Pague Menos, com a menção "Desenvolvido por LabSPM" |

As regras completas estão em [brands/mode-selection.md](brands/mode-selection.md).

## Começo rápido

Requisitos: Claude Code ou Claude Cowork, e Node.js 18 ou mais novo.

```
/plugin marketplace add <caminho ou URL git deste repositório>
/plugin install spm-brand@visual-spm
```

Depois é só pedir:

> Monte uma apresentação para a diretoria comercial sobre o painel de ruptura. Sou a Carla Mendes, do LabSPM, e apresento no dia 15 de janeiro de 2027. Preciso da aprovação para expandir o piloto para toda a rede. Seguem os resultados.

O guia completo, com requisitos, exemplos por modo e **o que informar para ter um bom resultado**, está em [docs/how-to-use.md](docs/how-to-use.md) (em inglês). O guia para fornecedores está em [plugins/spm-partner-brand/docs/how-to-use.md](plugins/spm-partner-brand/docs/how-to-use.md).

## Exemplos e templates

Abra os arquivos `.html` no navegador para ver o resultado sem instalar nada.

| Pasta | Conteúdo |
|---|---|
| [examples/pague-menos](examples/pague-menos) | Apresentação e relatório no modo Pague Menos |
| [examples/labspm](examples/labspm) | Apresentação e relatório no modo LabSPM |
| [examples/hybrid](examples/hybrid) | Apresentação no modo híbrido |
| [examples/partner](examples/partner) | Apresentação de um fornecedor para o Pague Menos |
| [templates](templates) | Modelos em branco de apresentação e relatório para cada modo, com todos os tipos de slide |

Os exemplos usam conteúdo fictício.

## Estrutura do repositório

```
visual-spm/
├── brands/                  Fonte única da verdade de cada marca
│   ├── pague-menos/         tokens.json, tokens.css, brand-guide.md, design-system.md, assets/
│   ├── labspm/              idem
│   ├── partner-neutral/     tokens neutros para apresentações de fornecedores
│   └── mode-selection.md    como escolher o modo
├── modes/                   Configuração de cada modo (marca, logos, capa, rodapé)
├── scripts/                 Geradores de apresentação e relatório
├── docs/                    Guia de uso e referência dos formatos
├── templates/               Modelos em branco
├── examples/                Exemplos preenchidos
├── plugins/
│   ├── spm-brand/           Plugin interno (3 skills)
│   └── spm-partner-brand/   Plugin para fornecedores (1 skill)
└── source-material/         Arquivos originais das marcas
```

Documentos de cada marca:

| | Pague Menos | LabSPM |
|---|---|---|
| Guia da marca | [brand-guide.md](brands/pague-menos/brand-guide.md) | [brand-guide.md](brands/labspm/brand-guide.md) |
| Design system | [design-system.md](brands/pague-menos/design-system.md) | [design-system.md](brands/labspm/design-system.md) |
| Design tokens | [tokens.json](brands/pague-menos/tokens.json) | [tokens.json](brands/labspm/tokens.json) |

## Como alterar a marca

As pastas dentro de `plugins/*/skills/*/assets`, `scripts` e parte de `references` são **cópias geradas**. Não edite ali. Altere na origem e gere de novo:

1. Edite `brands/<marca>/tokens.json` (cores, fontes, medidas), os guias em `brands/`, os modos em `modes/` ou os scripts em `scripts/`.
2. Rode:

```bash
npm install --prefix scripts
```

```bash
node scripts/build-all.mjs
```

Esse comando gera o `tokens.css` de cada marca, confere o contraste das cores, reconstrói os templates e exemplos e copia tudo para dentro dos plugins.

## Regras que valem para tudo

- Toda apresentação e todo relatório mostram **autor** (nome completo), **data** e **classificação**. O gerador não produz o arquivo sem autor e data.
- O conteúdo gerado é sempre em **português do Brasil**.
- A documentação do repositório é em inglês; só este README é em português.
- Logos nunca são redesenhados, recoloridos ou distorcidos. Use os arquivos de `brands/*/assets/logo`.
- A fonte DIN Pro é licenciada e não está neste repositório. Sem ela instalada, as apresentações Pague Menos usam Arial.

## Pontos a confirmar

- **Cores do LabSPM:** os arquivos do departamento divergem. Este repositório usa `#FF4800` e `#F9FF00`, que são as cores dos logos e fundos. O template antigo de PowerPoint usa `#FF6C00` e `#FFEB3B`.
- **Fonte do LabSPM:** não há fonte definida. Foi adotada a Aptos, usada no template antigo.
- **Área de respiro e tamanho mínimo do logo LabSPM:** valores propostos, sem definição oficial.
- **Regras para fornecedores:** as regras de logo vêm do manual da marca. As demais (onde o logo aparece, uso de cores) são uma proposta e devem ser validadas pelo Marketing.
