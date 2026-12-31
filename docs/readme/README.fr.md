<p align="center">
  <img src="../../brand/assets/generated/icon.png" alt="OxeeUI" width="120" />
</p>

<h1 align="center">OxeeUI</h1>

<p align="center">
  <sub><a href="../../README.md">English</a> · <strong>Français</strong></sub>
</p>

<p align="center"><b>L'environnement de développement agentique d'Oxeegen.</b><br/>
Lancez n'importe quel agent de code dans son propre worktree git — terminal, éditeur et revue de diff dans une seule fenêtre.</p>

<p align="center">
  <a href="../../LICENSE"><img src="https://img.shields.io/github/license/Oxeegen/OxeeUI?color=5E4AF5&label=licence" alt="Licence : MIT" /></a>
  <a href="https://github.com/Oxeegen/OxeeUI/releases/latest"><img src="https://img.shields.io/github/v/release/Oxeegen/OxeeUI?color=5E4AF5&label=version" alt="Dernière version" /></a>
  <a href="https://github.com/Oxeegen/OxeeUI/releases"><img src="https://img.shields.io/github/downloads/Oxeegen/OxeeUI/total?color=5E4AF5&label=t%C3%A9l%C3%A9chargements" alt="Téléchargements" /></a>
  <img src="https://img.shields.io/badge/plateforme-Windows%20%7C%20Linux%20%7C%20macOS-5E4AF5" alt="Plateformes : Windows, Linux et macOS" />
</p>

<p align="center">
  <a href="#téléchargement"><b>Téléchargement</b></a> ·
  <a href="#fonctionnalités"><b>Fonctionnalités</b></a> ·
  <a href="#agents-compatibles"><b>Agents</b></a> ·
  <a href="#moteurs-dia"><b>Moteurs d'IA</b></a> ·
  <a href="#la-pile-oxeegen"><b>Pile Oxeegen</b></a> ·
  <a href="#faq"><b>FAQ</b></a>
</p>

<p align="center">
  <img src="../../brand/assets/readme/feature-wall/split-screen.jpg" alt="OxeeUI exécutant un agent de code à côté de l'éditeur et de l'arborescence des fichiers" width="960" />
</p>

**OxeeUI** fait travailler les agents de code comme une équipe travaille vraiment :
plusieurs en même temps, chacun isolé dans son propre worktree git, avec le terminal,
l'arborescence des fichiers, l'éditeur et la revue de diff côte à côte. Confiez une
tâche à un agent, continuez votre travail, et revenez à une branche prête à être relue.

- **Plusieurs agents, une seule fenêtre.** Claude Code, Codex, Grok, Cursor, GitHub
  Copilot, OpenCode, Qwen Code, Kimi et une vingtaine d'autres tournent côte à côte.
  S'il tourne dans un terminal, il tourne ici.
- **Un travail isolé.** Chaque tâche a son propre worktree git : les agents ne se
  marchent jamais dessus — ni sur vos modifications.
- **Relire avant de fusionner.** Lisez le diff, annotez n'importe quelle ligne, renvoyez
  vos remarques à l'agent, puis committez, sans quitter l'application.
- **En local ou à distance.** Travaillez sur cette machine, ou sur un hôte SSH avec
  édition de fichiers, git et terminaux.
- **Sans compte, sans mesure d'audience.** Vos dépôts restent où ils sont, et les builds
  d'OxeeUI ne contiennent aucune clé d'analytics : aucune donnée d'utilisation n'est
  envoyée.
- **Au cœur de la pile Oxeegen.** Fait tourner Oxeegen Hermes sur les modèles d'Oxeegen,
  sur votre machine ou en ordinateur cloud géré — voir [La pile Oxeegen](#la-pile-oxeegen).

**L'obtenir :** [Windows](https://github.com/Oxeegen/OxeeUI/releases/latest/download/oxeeui-windows-setup.exe) (x64) ·
[Linux](https://github.com/Oxeegen/OxeeUI/releases/latest/download/oxeeui-linux-x86_64.AppImage) (AppImage) —
configuration requise dans [Téléchargement](#téléchargement).

## Fonctionnalités

<table>
<tr>
<td width="50%" valign="middle">

### Worktrees en parallèle

Envoyez un même prompt à plusieurs agents, chacun dans son propre worktree git isolé —
comparez les résultats et fusionnez le meilleur.

</td>
<td width="50%">
  <picture><source srcset="../../brand/assets/readme/feature-wall/parallel-worktrees.gif" type="image/gif"><img src="../../brand/assets/readme/feature-wall/parallel-worktrees.jpg" alt="Worktrees en parallèle" width="100%" /></picture>
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### Tous les agents CLI

Claude Code, Codex, Grok, Cursor, OpenCode, Qwen Code, Kimi, Goose, Cline et les autres —
tous pilotés depuis une seule fenêtre, avec vos propres abonnements.

</td>
<td width="50%">
  <picture><source srcset="../../brand/assets/readme/feature-wall/cli-agents.gif" type="image/gif"><img src="../../brand/assets/readme/feature-wall/cli-agents.jpg" alt="Un agent de code en ligne de commande dans OxeeUI" width="100%" /></picture>
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### Terminaux divisés

Des terminaux rapides au rendu GPU, divisibles à volonté, dont l'historique survit aux
redémarrages.

</td>
<td width="50%">
  <picture><source srcset="../../brand/assets/readme/feature-wall/terminal-splits.gif" type="image/gif"><img src="../../brand/assets/readme/feature-wall/terminal-splits.jpg" alt="Division des terminaux" width="100%" /></picture>
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### Annoter les diffs de l'IA

Commentez n'importe quelle ligne d'un diff et renvoyez vos remarques directement à
l'agent — relisez, modifiez et committez sans quitter l'application.

</td>
<td width="50%">
  <picture><source srcset="../../brand/assets/readme/feature-wall/annotate-diff.gif" type="image/gif"><img src="../../brand/assets/readme/feature-wall/annotate-diff.jpg" alt="Annotation d'un diff généré par l'IA" width="100%" /></picture>
</td>
</tr>
<tr>
<td width="50%" valign="middle">

### Glisser des fichiers vers les agents

Un éditeur complet avec sauvegarde automatique partout — glissez un fichier ou une
image depuis l'arborescence directement dans le prompt d'un agent.

</td>
<td width="50%">
  <picture><source srcset="../../brand/assets/readme/feature-wall/drag-files.gif" type="image/gif"><img src="../../brand/assets/readme/feature-wall/drag-files.jpg" alt="Glisser un fichier de l'arborescence vers le prompt d'un agent" width="100%" /></picture>
</td>
</tr>
</table>

**Également inclus :**

- **Worktrees SSH** — faites tourner des agents sur une machine distante avec édition de
  fichiers, git et terminaux, avec reconnexion automatique en cas de coupure.
- **GitHub dans l'application** — parcourez les pull requests et les issues, et ouvrez un
  worktree directement depuis une tâche.
- **Ouverture rapide** — passez d'un worktree, d'un fichier, d'un agent ou d'une commande
  à l'autre sans lâcher le clavier.
- **Comptes et consommation** — utilisation et réinitialisation des quotas par
  fournisseur, avec changement de compte sans nouvelle connexion.
- **Markdown et aperçus** — éditez le Markdown dans un éditeur riche, et prévisualisez
  images et PDF dans l'espace de travail.
- **Notifications et état « non lu »** — sachez quand un agent a terminé ou attend une
  action, et marquez les fils comme non lus pour y revenir plus tard.
- **Des icônes familières** — Material Icon Theme, le même jeu que VS Code, dans
  l'explorateur, les onglets, la recherche, le contrôle de source et les diffs.
- **Prêt à l'emploi** — un nouveau profil s'ouvre avec l'apparence Oxeegen : thème
  sombre, Cascadia Code et Monokai.

## Pourquoi OxeeUI

- **Pensé pour de nombreux agents.** OxeeUI suit quel agent travaille où, ce qu'il a
  modifié et quand il a besoin de vous.
- **Du vrai git, relu sur place.** Chaque agent travaille sur une vraie branche, dans son
  propre worktree de votre dépôt, et ses diffs, commentaires de ligne et commits sont dans
  la même fenêtre.
- **Une pile de bout en bout.** Oxeegen Hermes tourne sur les modèles d'Oxeegen — ceux-là
  mêmes qui font tourner OxeeOffice — tandis que Claude Code, Codex et 27 autres agents
  continuent de tourner à côté, avec leurs propres connexions.
- **Prêt sans la mise en place.** Une pile d'agents est difficile à mettre en place.
  Oxeegen fournit toute la plateforme en service géré mensuel, sur un ordinateur cloud
  dédié.
- **Ultra-Support 24/7.** Avec un contrat Oxeegen, l'équipe support d'Oxeegen prend en
  charge l'assistance, les mises à jour, la maintenance et la supervision de la
  plateforme.
- **Là où tourne votre code.** Sur cette machine, dans WSL sous Windows, sur un hôte SSH,
  ou dans un bureau virtuel dédié dans le centre de données d'Oxeegen.
- **L'automatisation intégrée.** Des exécutions d'agents planifiées, chacune dans un
  espace de travail neuf, et un agent coordinateur qui répartit le travail entre d'autres.
- **Open source et confidentiel.** Sous licence MIT, gratuit, et sans aucune mesure
  d'audience.

## Agents compatibles

Compatible avec **tous les agents en ligne de commande**. Ceux-ci sont reconnus
d'emblée :

<table>
<tr>
<td><a href="https://ampcode.com/manual#install"><img src="https://www.google.com/s2/favicons?domain=ampcode.com&sz=64" width="16" height="16" alt="" /> Amp</a></td>
<td><a href="https://antigravity.google/docs/cli-overview"><img src="https://www.google.com/s2/favicons?domain=antigravity.google&sz=64" width="16" height="16" alt="" /> Antigravity</a></td>
<td><a href="https://docs.augmentcode.com/cli/overview"><img src="https://www.google.com/s2/favicons?domain=augmentcode.com&sz=64" width="16" height="16" alt="" /> Auggie</a></td>
<td><a href="https://github.com/autohandai/code-cli"><img src="https://www.google.com/s2/favicons?domain=autohand.ai&sz=64" width="16" height="16" alt="" /> Autohand Code</a></td>
<td><a href="https://docs.anthropic.com/claude/docs/claude-code"><img src="../../brand/assets/readme/agents/claude.svg" width="16" height="16" alt="" /> Claude Code</a></td>
</tr>
<tr>
<td><a href="https://docs.cline.bot/cline-cli/overview"><img src="https://www.google.com/s2/favicons?domain=cline.bot&sz=64" width="16" height="16" alt="" /> Cline</a></td>
<td><a href="https://www.codebuff.com/docs/help/quick-start"><img src="https://www.google.com/s2/favicons?domain=codebuff.com&sz=64" width="16" height="16" alt="" /> Codebuff</a></td>
<td><a href="https://github.com/openai/codex"><img src="https://www.google.com/s2/favicons?domain=openai.com&sz=64" width="16" height="16" alt="" /> Codex</a></td>
<td><a href="https://commandcode.ai/docs/quickstart"><img src="https://www.google.com/s2/favicons?domain=commandcode.ai&sz=64" width="16" height="16" alt="" /> Command Code</a></td>
<td><a href="https://docs.continue.dev/guides/cli"><img src="https://www.google.com/s2/favicons?domain=continue.dev&sz=64" width="16" height="16" alt="" /> Continue</a></td>
</tr>
<tr>
<td><a href="https://github.com/charmbracelet/crush"><img src="https://www.google.com/s2/favicons?domain=charm.sh&sz=64" width="16" height="16" alt="" /> Crush</a></td>
<td><a href="https://cursor.com/cli"><img src="https://www.google.com/s2/favicons?domain=cursor.com&sz=64" width="16" height="16" alt="" /> Cursor</a></td>
<td><a href="https://devin.ai/cli"><img src="https://www.google.com/s2/favicons?domain=devin.ai&sz=64" width="16" height="16" alt="" /> Devin</a></td>
<td><a href="https://docs.factory.ai/cli/getting-started/quickstart"><img src="../../brand/assets/readme/agents/droid.svg" width="16" height="16" alt="" /> Droid</a></td>
<td><a href="https://docs.github.com/en/copilot/how-tos/set-up/install-copilot-cli"><img src="https://www.google.com/s2/favicons?domain=github.com&sz=64" width="16" height="16" alt="" /> GitHub Copilot</a></td>
</tr>
<tr>
<td><a href="https://block.github.io/goose/docs/quickstart/"><img src="https://www.google.com/s2/favicons?domain=goose-docs.ai&sz=64" width="16" height="16" alt="" /> Goose</a></td>
<td><a href="https://x.ai/cli"><img src="https://www.google.com/s2/favicons?domain=x.ai&sz=64" width="16" height="16" alt="" /> Grok</a></td>
<td><a href="https://hermes-agent.nousresearch.com/docs/"><img src="https://www.google.com/s2/favicons?domain=nousresearch.com&sz=64" width="16" height="16" alt="" /> Hermes Agent</a></td>
<td><a href="https://kilo.ai/docs/cli"><img src="https://www.google.com/s2/favicons?domain=kilo.ai&sz=64" width="16" height="16" alt="" /> Kilo Code</a></td>
<td><a href="https://www.kimi.com/code/docs/en/kimi-code-cli/getting-started.html"><img src="https://www.google.com/s2/favicons?domain=moonshot.cn&sz=64" width="16" height="16" alt="" /> Kimi</a></td>
</tr>
<tr>
<td><a href="https://kiro.dev/docs/cli/"><img src="https://www.google.com/s2/favicons?domain=kiro.dev&sz=64" width="16" height="16" alt="" /> Kiro</a></td>
<td><a href="https://mimo.xiaomi.com/coder"><img src="https://www.google.com/s2/favicons?domain=mimo.xiaomi.com&sz=64" width="16" height="16" alt="" /> MiMo Code</a></td>
<td><a href="https://github.com/mistralai/mistral-vibe"><img src="https://www.google.com/s2/favicons?domain=mistral.ai&sz=64" width="16" height="16" alt="" /> Mistral Vibe</a></td>
<td><a href="https://omp.sh"><img src="https://omp.sh/favicon.svg" width="16" height="16" alt="" /> oh-my-pi</a></td>
<td><a href="https://openclaude.gitlawb.com/"><img src="../../brand/assets/readme/agents/openclaude.png" width="16" height="16" alt="" /> OpenClaude</a></td>
</tr>
<tr>
<td><a href="https://opencode.ai/docs/cli/"><img src="https://www.google.com/s2/favicons?domain=opencode.ai&sz=64" width="16" height="16" alt="" /> OpenCode</a></td>
<td><a href="https://pi.dev"><img src="https://pi.dev/favicon.svg" width="16" height="16" alt="" /> Pi</a></td>
<td><a href="https://github.com/QwenLM/qwen-code"><img src="https://www.google.com/s2/favicons?domain=qwenlm.github.io&sz=64" width="16" height="16" alt="" /> Qwen Code</a></td>
<td><a href="https://support.atlassian.com/rovo/docs/install-and-run-rovo-dev-cli-on-your-device/"><img src="https://www.google.com/s2/favicons?domain=atlassian.com&sz=64" width="16" height="16" alt="" /> Rovo Dev</a></td>
<td><b>+ tout agent CLI</b></td>
</tr>
</table>

## Moteurs d'IA

**Oxeegen Hermes.** Le moteur principal d'OxeeUI est Oxeegen Hermes, la version
d'Oxeegen de l'agent Hermes. Il appelle les modèles d'Oxeegen — Max, Pro, Flash et
Instant — par l'API Oxeegen : les mêmes modèles et la même API qu'OxeeOffice, servis
depuis les serveurs d'Oxeegen dans une région US et une région UE, chacune avec ses
propres clés.

**Géré par Oxeegen.** Assembler un agent, l'accès aux modèles, les clés, les
environnements d'exécution et les hôtes distants, c'est là que la plupart des équipes
calent. Avec un contrat Oxeegen, toute la plateforme tourne dans un bureau virtuel (VDI)
dédié dans le centre de données cloud d'Oxeegen, installée et configurée, en forfait
mensuel géré par Oxeegen et couvert par l'**Ultra-Support 24/7** : assistance, mises à
jour, maintenance et supervision. Voir les
[ordinateurs cloud d'Oxeegen](https://www.oxeegen.com/computer).

**Tout autre agent.** OxeeUI n'appelle jamais de modèle lui-même — c'est chaque agent qui
le fait, avec ce qu'il est configuré pour utiliser : un forfait Claude ou ChatGPT, une
clé d'API, ou un endpoint auto-hébergé. Les agents qui acceptent un fournisseur
compatible OpenAI personnalisé, comme OpenCode, Qwen Code, Cline ou Kilo Code, peuvent
aussi utiliser l'API Oxeegen : renseignez l'endpoint et la clé dans la configuration
propre à l'agent, ou en variables d'environnement dans **Paramètres → Agents**.

**Comptes et environnements.** **Paramètres → Comptes** passe d'une connexion Claude ou
Codex à l'autre sans vous reconnecter, et affiche l'utilisation en direct et les
réinitialisations de quotas. Les agents tournent sur cette machine, dans WSL ou sur un
hôte SSH ; **Paramètres → Agents** définit l'agent par défaut et le mode d'autorisation
par défaut, **Yolo** ou **Manuel**.

## La pile Oxeegen

Oxeegen construit une **pile d'IA souveraine** : ses propres modèles, servis depuis ses
propres serveurs d'inférence, et les applications de bureau qui les mettent au travail.

|                                                           |                                                                                                                                              |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Modèles Oxeegen**                                       | Max, Pro, Flash et Instant, qui tournent sur les serveurs d'Oxeegen et sont servis par une API compatible OpenAI, avec des régions US et UE. |
| **Oxeegen Hermes**                                        | La version d'Oxeegen de l'agent Hermes, qui tourne sur les modèles d'Oxeegen — le moteur principal d'OxeeUI.                                 |
| **[OxeeOffice](https://github.com/Oxeegen/OxeeOffice)**   | La suite bureautique IA : fichiers Word, Excel, PowerPoint et PDF, édités avec une IA qui tourne sur les modèles d'Oxeegen.                  |
| **[VOxee](https://github.com/Oxeegen/VOxee)**             | La voix en texte : dictée, transcription de réunions et notes, sur les modèles auto-hébergés d'Oxeegen.                                      |
| **OxeeUI**                                                | L'environnement de développement agentique — ce dépôt.                                                                                       |
| **[Ordinateurs cloud](https://www.oxeegen.com/computer)** | Des bureaux virtuels gérés dans le centre de données d'Oxeegen, avec l'Ultra-Support 24/7, dont une plateforme OxeeUI dédiée.                |

OxeeUI est le poste du développeur dans cette pile. Il fait tourner Oxeegen Hermes et les
agents de code que votre équipe utilise déjà, sur votre propre machine ou dans un
ordinateur cloud Oxeegen — voir [Moteurs d'IA](#moteurs-dia).

## Téléchargement

| Plateforme             | Configuration requise     | Téléchargement                                                                                                            |
| ---------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Windows** (x64)      | Windows 10 ou plus récent | [`oxeeui-windows-setup.exe`](https://github.com/Oxeegen/OxeeUI/releases/latest/download/oxeeui-windows-setup.exe)         |
| **Linux** (x86_64)     | Environnement FUSE 2      | [`oxeeui-linux-x86_64.AppImage`](https://github.com/Oxeegen/OxeeUI/releases/latest/download/oxeeui-linux-x86_64.AppImage) |
| **macOS** (puce Apple) | macOS 13.4 ou plus récent | [`oxeeui-macos-arm64.dmg`](https://github.com/Oxeegen/OxeeUI/releases/latest/download/oxeeui-macos-arm64.dmg)             |

Toutes les versions et leurs notes sont sur la page [Releases](https://github.com/Oxeegen/OxeeUI/releases).
Les installateurs **ne sont pas signés** : au premier lancement, Windows SmartScreen
affiche un avertissement — choisissez **Informations complémentaires → Exécuter quand
même**.

<details>
<summary><b>Ouvrir OxeeUI sur un Mac</b></summary>

Ouvrez l'image disque et glissez OxeeUI dans Applications. L'application n'est pas encore
signée avec un certificat Apple Developer : macOS bloque donc le premier lancement.
Essayez de l'ouvrir une fois, puis allez dans **Réglages Système → Confidentialité et
sécurité** et choisissez **Ouvrir quand même**. macOS ne le demande que la première fois.

Sur Mac, les mises à jour s'installent à la main : OxeeUI vous prévient quand une nouvelle
version est disponible et propose le téléchargement. Glissez la nouvelle copie à la place
de l'ancienne, puis autorisez-la une fois. Vos réglages sont conservés.

</details>

<details>
<summary><b>Lancer l'AppImage sous Linux</b></summary>

L'AppImage s'exécute sur place. Installez l'environnement FUSE 2 s'il manque
(`sudo apt install libfuse2` ; sous Ubuntu 24.04, le paquet s'appelle `libfuse2t64`),
rendez le fichier exécutable, puis lancez-le :

```bash
chmod +x oxeeui-linux-x86_64.AppImage
./oxeeui-linux-x86_64.AppImage
```

</details>

## FAQ

<details>
<summary><b>OxeeUI est-il gratuit ?</b></summary>

Oui. OxeeUI est un logiciel open source distribué sous licence MIT. Oxeegen Hermes
utilise une clé d'API Oxeegen, les autres agents vos propres abonnements ou clés d'API,
et la plateforme cloud gérée avec l'Ultra-Support 24/7 est un forfait mensuel proposé
par Oxeegen.

</details>

<details>
<summary><b>Avec quels agents de code fonctionne-t-il ?</b></summary>

Avec tout agent qui tourne dans un terminal. Ceux de la liste
[Agents compatibles](#agents-compatibles) sont reconnus d'emblée ; tout autre agent en
ligne de commande tourne dans un onglet de terminal classique.

</details>

<details>
<summary><b>OxeeUI envoie-t-il mon code quelque part ?</b></summary>

Non. Les dépôts et les worktrees restent sur votre machine, ou sur les hôtes SSH que vous
connectez. Les builds d'OxeeUI ne contiennent aucune clé d'analytics : aucune donnée
d'utilisation n'est envoyée. Les agents que vous lancez échangent avec leurs propres
fournisseurs de modèles, exactement comme dans n'importe quel terminal.

</details>

<details>
<summary><b>Puis-je utiliser les modèles d'Oxeegen ?</b></summary>

Oui. Oxeegen Hermes tourne dessus, tout comme n'importe quel agent qui accepte un
endpoint compatible OpenAI personnalisé, comme OpenCode, Qwen Code, Cline ou Kilo Code.
Les clés sont délivrées par région (US ou UE) ; [Moteurs d'IA](#moteurs-dia) explique où
renseigner l'endpoint et la clé.

</details>

<details>
<summary><b>Oxeegen peut-il l'héberger et le gérer pour nous ?</b></summary>

Oui. Avec un contrat Oxeegen, toute la plateforme tourne dans un bureau virtuel dédié
dans le centre de données cloud d'Oxeegen, installée et configurée, en forfait mensuel
géré avec l'Ultra-Support 24/7. Voir les
[ordinateurs cloud d'Oxeegen](https://www.oxeegen.com/computer).

</details>

<details>
<summary><b>Les agents peuvent-ils tourner sur une machine distante ?</b></summary>

Oui. Les worktrees SSH donnent à un agent un hôte distant avec édition de fichiers, git
et terminaux, et se reconnectent automatiquement en cas de coupure.

</details>

<details>
<summary><b>Existe-t-il une version macOS ?</b></summary>

Oui, pour les Mac à puce Apple sous macOS 13.4 ou plus récent. L'application n'est pas
encore signée avec un certificat Apple Developer : le premier lancement doit être autorisé
dans Réglages Système ; voir [Téléchargement](#téléchargement). Il n'y a pas de version
Intel.

</details>

<details>
<summary><b>Pourquoi Windows affiche-t-il un avertissement à l'installation ?</b></summary>

L'installateur n'est pas encore signé, donc SmartScreen ne le reconnaît pas. Choisissez
**Informations complémentaires → Exécuter quand même**.

</details>

## Développement

```bash
pnpm install
pnpm dev
```

Les vérifications, la création des installateurs et les releases sont décrites dans
[CONTRIBUTING.md](../../.github/CONTRIBUTING.md) (en anglais).

## Licence

OxeeUI est un logiciel open source distribué sous [licence MIT](../../LICENSE).

Maintenu par [Oxeegen](https://oxeegen.com).
