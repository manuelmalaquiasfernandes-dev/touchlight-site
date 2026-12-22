# Integração do Visualizador 3D `TouchLight.glb` no Site TouchLight

Este plano define a integração limpa do visualizador 3D interativo `TouchLightGlbViewer` na secção inicial (`Hero`) do site estático **TouchLight**, com suporte a vistas dedicadas (`Exterior`, `XLR`, `USB-C`, `Interior`), compatibilidade total com GitHub Pages (`import.meta.env.BASE_URL`) e preservação integral da identidade visual e da arquitetura do software/APK.

---

## Revisão do Utilizador e Decisões Críticas

> [!IMPORTANT]
> **Isolamento de Repositórios (Zero Conflito com Backend USB-C e APK Android):** Este espaço de trabalho corresponde exclusivamente ao **site estático TouchLight**. Não existe aqui o servidor `server.ts` (backend USB-C) nem a pasta `touchlight_tablet/` (repositório separado `touchlight-dmx`). Nenhuma alteração neste site interfere com o backend USB-C, com os papéis dinâmicos Main/Auxiliar do tablet, com o auto-update via `latest.json` nem com a assinatura de release Android.

> [!WARNING]
> **Ficheiro `public/models/TouchLight.glb` ainda não presente neste workspace:** Confirmou-se que não existe atualmente nenhum ficheiro `public/models/TouchLight.glb` nesta pasta de trabalho (logo, não há qualquer risco de sobrescrever ou conflituar com o seu modelo real). O visualizador ficará configurado para carregar `${import.meta.env.BASE_URL}models/TouchLight.glb` assim que o ficheiro seja colocado em `public/models/TouchLight.glb`, apresentando entretanto uma mensagem de erro/estado clara e discreta quando o ficheiro devolver `404` ou HTML de fallback.

- **Âmbito da execução neste workspace**: Apenas integração do visualizador 3D (`TouchLightGlbViewer`) e ajuste responsivo da secção inicial (`HeroSection`), mantendo intactos downloads, demonstração web, contacto, cabeçalhos de segurança CSP/HSTS e dependências (`three` e `@types/three` já instalados).
- **Terminologia da marca**: Preservar a regra definida anteriormente de usar sempre **"interface"** (nunca *"consola"*) em toda a interface visível do site e sem qualquer menção a IA ou Gemini.

---

## 1. Visão Geral e Conceito Principal

- **O que faz**: Substitui o layout de coluna única da secção inicial por uma grelha responsiva com o texto principal à esquerda e o visualizador interativo `TouchLightGlbViewer` à direita, carregando o modelo real `TouchLight.glb` em Three.js / WebGL.
- **Público-alvo**: Técnicos de luz, escolas, auditórios, teatros e bandas que visitam a página oficial do TouchLight em desktop, tablet ou telemóvel.
- **Valor principal**: Permite rodar, aproximar e inspecionar o modelo 3D real do equipamento — incluindo o interior ao ocultar os nós da tampa (`Tampa` / `TouchLight`) — mantendo carregamento rápido, zero erros de TypeScript (`tsc --noEmit`) e compatibilidade direta com GitHub Pages e Netlify.

---

## 2. Experiência de Utilizador e Design Visual

- **Fluxos principais**:
  1. Ao abrir o site, o visitante vê o título principal, a descrição e os botões de ação lado a lado com o viewport 3D (ou empilhados verticalmente em telemóvel sem sobreposição nem corte de botões).
  2. O componente obtém `${import.meta.env.BASE_URL}models/TouchLight.glb`, valida que a resposta é um binário glTF válido (evitando falhas silenciosas em hosts SPA que devolvem `index.html`), enquadra automaticamente o modelo via `Box3` e ativa `OrbitControls`.
  3. Na barra inferior compacta, o visitante alterna entre 4 vistas suaves: **Exterior**, **XLR**, **USB-C** e **Interior** (esta última oculta os nós de tampa/topo como `Tampa` e `TouchLight` para expor a montagem interna, restaurando-os nas restantes vistas).
  4. Caso o ficheiro `.glb` falhe (`404`/rede) ou o navegador não suporte WebGL, é apresentado um cartão de aviso técnico legível com botão de nova tentativa.
- **Identidade visual e tema**:
  - **Estética**: Editorial técnica escura, limpa e sem elementos decorativos supérfluos.
  - **Paleta**: Fundo `#080a0f`, cartões `#0f131b`, viewport 3D `#0b0f17`, destaque âmbar `#f59e0b`, texto branco `#f3f4f6` e cinzentos neutros.
  - **Tipografia**: `Pacifico` reservada exclusivamente ao logótipo *TouchLight* e `Inter` em todo o restante texto e controlos.
  - **Desempenho WebGL**: Sem `backdrop-filter` sobre o canvas, renderização sob demanda (`requestRender`), deteção de software WebGL (`SwiftShader`/`llvmpipe`) e pausa automática fora do ecrã (`IntersectionObserver`).

---

## 3. Decisões Principais e Compromissos

- **Carregamento com validação binária do `.glb`**:
  - *Abordagem escolhida*: Verificar a resposta HTTP e o cabeçalho mágico binário `glTF` antes de passar o buffer ao `GLTFLoader.parse`, construindo o URL com `${import.meta.env.BASE_URL}models/TouchLight.glb`.
  - *Porquê*: Garante compatibilidade imediata com subcaminhos do GitHub Pages (`base: './'`) e impede erros confusos de JSON quando um servidor devolve HTML em vez de `404`.
- **Controlo de visibilidade por nome de nó no modo Interior**:
  - *Abordagem escolhida*: Percorrer a hierarquia do `gltf.scene` procurando nós cujo nome corresponda a tampa/topo (`tampa`, `lid`, `top`, `cover`, `touchlight`) de forma insensível a maiúsculas, guardando a visibilidade original para alternância fiável entre `Interior` e as vistas exteriores.
  - *Porquê*: Funciona imediatamente com a estrutura real do `TouchLight.glb` exportado e evita alterar materiais ou geometrias do modelo original.
- **Preservação integral da configuração atual**:
  - *Abordagem escolhida*: Reutilizar `three` e `@types/three` já presentes e a CSP já configurada (`img-src 'self' data: blob:` e `connect-src 'self' blob: https://api.github.com`).
  - *Porquê*: Zero alterações desnecessárias em ficheiros de build ou cabeçalhos de segurança.

---

## 4. Arquitetura Técnica e Estratégia de Dados *(Referência Técnica)*

### Diagrama de Arquitetura e Fluxo

```text
┌───────────────────────────────────────────────────────────────────────┐
│                         HeroSection (Início)                          │
│  ┌──────────────────────────────┐  ┌───────────────────────────────┐  │
│  │ Bloco Editorial              │  │     TouchLightGlbViewer       │  │
│  │ • Kicker técnico DMX512      │  │ ┌───────────────────────────┐ │  │
│  │ • Título principal + resumo  │  │ │ Canvas WebGL (Three.js)   │ │  │
│  │ • 2 CTAs (Testar / Download) │  │ │ • GLTFLoader + Box3 Fit   │ │  │
│  └──────────────────────────────┘  │ │ • RoomEnvironment + Rig   │ │  │
│                                    │ │ • OrbitControls + Damping │ │  │
│  ┌──────────────────────────────┐  │ └───────────────────────────┘ │  │
│  │ 4 Cartões de Destaque        │  │ ┌───────────────────────────┐ │  │
│  └──────────────────────────────┘  │ │ Barra de Vistas:          │ │  │
│                                    │ │ Exterior|XLR|USB-C|Inter. │ │  │
│                                    │ └───────────────────────────┘ │  │
│                                    │  Fallback: Erro 404 / WebGL   │  │
│                                    └──────────────▲────────────────┘  │
└───────────────────────────────────────────────────┼───────────────────┘
                                                    │ fetch(BASE_URL +
                                                    │  'models/TouchLight.glb')
                                                    ▼
                                     [ public/models/TouchLight.glb ]
                                     (Ativo estático fornecido no repo)
```

### Mapa de Estados e Interações do Visualizador

- **Estados do ciclo de vida**: `loading` → `ready` | `error` (erro de rede / `404` / ficheiro inválido) | `no-webgl` (WebGL indisponível ou contexto perdido).
- **Controlo de vistas**:
  - `Exterior`: Câmara em ângulo 3/4 de topo + nós da tampa visíveis + rotação suave opcional (desligada automaticamente ao interagir ou com `prefers-reduced-motion`).
  - `XLR`: Transição amortecida (`THREE.MathUtils.damp`) para a face frontal das saídas XLR + nós da tampa visíveis.
  - `USB-C`: Transição amortecida para a face traseira USB-C + nós da tampa visíveis.
  - `Interior`: Transição amortecida para vista 3/4 superior + ocultação dos nós de tampa (`Tampa`, `TouchLight`, etc.) para inspecionar o interior.
- **Gestão de recursos**: Limpeza completa ao desmontar (`ResizeObserver`, `IntersectionObserver`, `AbortController`, `OrbitControls`, geometrias, texturas, materiais, `RoomEnvironment` e `WebGLRenderer`), tudo em UTF-8 sem BOM e validado com `tsc --noEmit` e `vite build`.

### Confirmação de Arquitetura do Software / APK (`touchlight-dmx` — Repositório Separado)

- Mantém-se intacta a arquitetura acordada no repositório do software (fora deste workspace):
  - Isolamento completo do projeto Android/Capacitor em `touchlight_tablet/`.
  - Papéis dinâmicos **Main** (tablet com interface DMX via USB OTG, dono único da saída DMX local) vs. **Auxiliar** (PC como Main com interface ligada e tablet sincronizado por USB/Wi-Fi com saída DMX local desativada), sem dependência de ADB nem ecrã *"Ecrãs & Ligação"* no APK.
  - Verificação de atualizações via `latest.json` / GitHub Releases (`touchlight-releases`) com confirmação do utilizador e preservação das variáveis de assinatura de release (`ANDROID_KEYSTORE_PATH`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_VERSION_CODE`, `VITE_TOUCHLIGHT_APP_VERSION`).
