# `README.md`

`templater` is a early-stage MVP snippet management CLI util. It is output-agnostic tool, that operates on top of [`handlebars`](https://handlebarsjs.com/) templates - i.e. you can manage any kind of snippet, as long as you can express it with template. Whether it's

- `bash` / `zsh` snippets
- complex SQL queries
- or long-ass prompts that you don't want to remember, or go through process of mental gymnastics every time you have to explain that shit to a clanka

Contents

- [How it works?](#how-it-works)
- [How to setup?](#how-to-setup)
- [Feature support](#feature-support)
- [Motivation](#motivation)
- [Roadmap](#roadmap)

## How it works?

![./resources/gif/readme--01-how-it-works--01-basic-use-1280.gif](./resources/gif/readme--01-how-it-works--01-basic-use-1280.gif)

After running the command, you should automatically have following contents in your clipboard

![./resources/png/readme--01-how-it-works--01-clipboard-contents.png](./resources/png/readme--01-how-it-works--01-clipboard-contents.png)

### `templater` under the hood

`templater` works with concept of workflows. A workflow is a `.json` / `.yaml` config file, that generates simple CLI programs / series of prompts, on top of [`inquirer` library](https://www.npmjs.com/package/inquirer).

example workflow (available [here](./fixtures/unit-test-workspace/workflows/test-workflow.yml))

```yaml
# Workflow file references template
# path can be relative, assuming both workflow and template are located in same workspace
templateFile: templates/test-template-basic.hbs
steps:
  - type: select
    # Defines variable name `selectStep`, that will contain picked value out of `literalValue1..3`
    id: selectStep
    message: pick an option
    valueType: string
    choices:
      type: literal
      values:
        - literalValue1
        - literalValue2
        - literalValue3
```

example template (available [here](./fixtures/unit-test-workspace/templates/test-template-basic.hbs))

```hbs
passed value from workflow: {{selectStep}}
```

Each workflow has required field of `templateFile`, which references template to be interpolated with variables from user input. User input, that populate variables rendered by `handlebars` template is retrieved from generated series of [`inquirer`](https://www.npmjs.com/package/inquirer) prompts.

You can run example workflow within the cloned repository using following command

```sh
./bin/templater -w "$PWD/fixtures/unit-test-workspace" workflows/test-workflow.yml
```

### Practical recommendations to make this an efficient tool

or if you want to try setting it up right away, skip to ["setup guide"](#how-to-setup)

#### recommendation \#1 - [`fzf`](https://github.com/junegunn/fzf)

Basically, you don't want to type workflow name everytime one needs to run `templater`, or frankly any tool for recall a usable snippet. [`fzf`](https://github.com/junegunn/fzf) fuzzy finder is a good tool for picking entrypoint workflow to run, that will reference template to render.

You can assemble a simple workflow picker

![./resources/gif/readme--01-how-it-works--02-fzf-recommendation-1280.gif](./resources/gif/readme--01-how-it-works--02-fzf-recommendation-1280.gif)

using following snippet

```sh
# Check if executables on which bash function depends are present
function check_dependencies() {
  if ! which "find"; then
    echo "\"find\" dependency not found, install via your package manager" >&2
    return 1
  fi
  if ! which "fzf"; then
    echo "\"fzf\" dependency not found, install via your package manager" >&2
    return 1
  fi
  if ! which "sed"; then
    echo "\"sed\" dependency not found, install via your package manager" >&2
    return 1
  fi
}

check_dependencies
# Generic util
# 1st argument = workspace - root path from which workflows are searched
# rest arguments = CLI options passed to `templater`
function templater_run_workflow_in_workspace() {
  local templater_workspace="$1"
  if [[ ! -d $templater_workspace ]]; then
    echo "path to workspace \"$templater_workspace\" is not a directory" >&2
    return 1
  fi
  shift 1
  local absolute_starting_point_path
  local fzf_output
  absolute_starting_point_path="$(realpath "$templater_workspace")"
  fzf_output="$(find "$absolute_starting_point_path/workflows" -type f -printf "%p\n"  | sed "s|${absolute_starting_point_path}/||" | fzf)"
  local fzf_result=$?
  if [[ $fzf_result != 0 ]]; then
    echo "fzf status code $fzf_result" >&2
    return 1
  fi
  if [[ ! $fzf_output ]]; then
    echo "no file selected" >&2
    return 0
  fi
  # Requires `templater` to be present in $PATH
  templater -w "$templater_workspace" "$@" "$fzf_output"
}

# Specific util to run `templater` without any additional CLI flags
function templater_run() {
  local templater_workspace="$1"
  if [[ ! -d $templater_workspace ]]; then
    echo "path to workspace \"$templater_workspace\" is not a directory" >&2
    return 1
  fi
  templater_run_workflow_in_workspace "$templater_workspace"
}
```

and test with following one-liner in root folder of cloned repository

```sh
# To resolve `templater` executable path
PATH="$PATH:$PWD/bin"
templater_run "$PWD/fixtures/unit-test-workspace"
```

#### recommendation \#2 - shell alias

[`alias`](https://en.wikipedia.org/wiki/Alias_%28command%29) is strongly recommended as well; for example

![./resources/gif/readme--01-how-it-works--03-alias-recommendation-1280.gif](./resources/gif/readme--01-how-it-works--03-alias-recommendation-1280.gif)

using following snippet

```sh
# as for "TeMPLater Test" (uppercase denoting letters used for composing the shortcut)
alias tmplt="templater_run \"\$PWD/fixtures/unit-test-workspace\""
```

Motivation for using `alias` is ease of workspace switching rather than typing speed. As you could see in previous examples

```sh
# workspace passed as `-w` argument
templater -w "$templater_workspace" "$@" "$fzf_output"
```

Workspaces are passed as `-w` argument to `templater` executable. Workspaces are basically resources used for composing a snippet, but in simpler terms they are folders with following structure

```txt
.
├── templates
├── terms
└── workflows

4 directories
```

ATM there are 3 types of resources

- `templates` - rendered texts
- `workflows` - configurable mini-programs, that prefill user input
- `terms` - config files containing options used for [`select`](https://www.npmjs.com/package/@inquirer/select), or [`checkbox`](https://www.npmjs.com/package/@inquirer/checkbox) prompts

Notice that in example workflow (available [here](./fixtures/unit-test-workspace/workflows/test-workflow.yml)), resources within workspace can be identified using relative path.

![./resources/png/readme--01-how-it-works--02-relative-resource-paths-in-workspace.png](./resources/png/readme--01-how-it-works--02-relative-resource-paths-in-workspace.png)

Workspace option `-w` is a required option and as a consequence, inherently each template and workflow belongs under a workspace.

command to create workspace = TBD

For now a simple `mkdir` will suffice, as there are no further restriction on workspace, other than expecting mentioned subfolders

```sh
mkdir templates terms workflows
```

or

```sh
mkdir -p workspace/templates workspace/terms workspace/workflows
```

Organization of workspaces is subject to user decisions; workspaces can be containers per-project, or containers per-use-case, whether it's for `bash` snippets that you didn't have time to put together into maintained functionality / viable scripts,, but you need to keep it somewhere as a workaround, or for prompt crafting, for whatever is not skillified in your project using `AGENTS.md` for some reason

## How to setup?

<span style="color: #FFD700;">⚠️</span> Heavy PoC - naturally untested outside of my Linux workstation

### Dependencies

- [`bun`](https://bun.sh/)
- [`fzf`](https://github.com/junegunn/fzf) (recommended)

### 1. `git clone` + dependency checks

```sh
# Check if executables on which bash function depends are present
function check_dependencies() {
  if ! which "bun"; then
    echo "\"bun\" dependency not found, install" >&2
    return 1
  fi
  if ! which "find"; then
    echo "\"find\" dependency not found, install via your package manager" >&2
    return 1
  fi
  if ! which "fzf"; then
    echo "\"fzf\" dependency not found, install via your package manager" >&2
    return 1
  fi
  if ! which "sed"; then
    echo "\"sed\" dependency not found, install via your package manager" >&2
    return 1
  fi
}

function setup() {
  # Check deps and fail if there's a dependency missing
  check_dependencies || return $?
  git clone "https://codeberg.org/koniferous22/templater.git"
}

setup
```

### 2. Configure shell utils

Define `templater` related functions in your `.bashrc` / `.zshrc`

Note for `nushell` users - sadly didn't have time to write `nushell` equivalent :(

```sh
# Generic util
# 1st argument = workspace - root path from which workflows are searched
# rest arguments = CLI options passed to `templater`
function templater_run_workflow_in_workspace() {
  local templater_workspace="$1"
  if [[ ! -d $templater_workspace ]]; then
    echo "path to workspace \"$templater_workspace\" is not a directory" >&2
    return 1
  fi
  shift 1
  local absolute_starting_point_path
  local fzf_output
  absolute_starting_point_path="$(realpath "$templater_workspace")"
  fzf_output="$(find "$absolute_starting_point_path/workflows" -type f -printf "%p\n"  | sed "s|${absolute_starting_point_path}/||" | fzf)"
  local fzf_result=$?
  if [[ $fzf_result != 0 ]]; then
    echo "fzf status code $fzf_result" >&2
    return 1
  fi
  if [[ ! $fzf_output ]]; then
    echo "no file selected" >&2
    return 0
  fi
  # Requires `templater` to be present in $PATH
  templater -w "$templater_workspace" "$@" "$fzf_output"
}

# Specific util to run `templater` without any additional CLI flags
function templater_run() {
  local templater_workspace="$1"
  if [[ ! -d $templater_workspace ]]; then
    echo "path to workspace \"$templater_workspace\" is not a directory" >&2
    return 1
  fi
  templater_run_workflow_in_workspace "$templater_workspace"
}

# Runs `templater` with additional "-u" flag
function templater_run_unsafe() {
  local templater_workspace="$1"
  if [[ ! -d $templater_workspace ]]; then
    echo "path to workspace \"$templater_workspace\" is not a directory" >&2
    return 1
  fi
  templater_run_workflow_in_workspace "$templater_workspace" "-u"
}
```

### 3. Create workspaces in your FS

```sh
mkdir templates terms workflows
```

or

```sh
# ⚠️ make sure to reconfigure
mkdir -p /my/path/to/templater/workspace1/templates /my/path/to/templater/workspace1/terms /my/path/to/templater/workspace1/workflows
```

### 4. Define workspace env variables and `alias`es

#### workspace env variables

<span style="color: #FFD700;">⚠️</span> make sure to reconfigure

```sh
# either `~/.bash_profile`, or `.zshenv
# ⚠️ make sure to reconfigure
TEMPLATER_WORKSPACE1=/my/path/to/templater/workspace1
# ⚠️ make sure to reconfigure
TEMPLATER_WORKSPACE2=/my/path/to/templater/workspace2
```

#### `alias`es

```sh
# either `~/.bashrc`, or `.zshrc
ptmpw1="templater_run \"\$TEMPLATER_WORKSPACE1\""
ptmpw2="templater_run \"\$TEMPLATER_WORKSPACE2\""
# unsafe variants
ptmpwu1="templater_run_unsafe \"\$TEMPLATER_WORKSPACE1\""
ptmpwu2="templater_run_unsafe \"\$TEMPLATER_WORKSPACE2\""
```

## Feature support

<span style="color: #FFD700;">⚠️</span> this section is work in progress and potentially subject to frequent changes

### workflow syntax

TBD

### `handlebars` template syntax

`templater` uses restricted `handlebars` template syntax

Following `handlebars` features are not supported

- [`decorators`](https://handlebarsjs.com/api-reference/runtime.html#handlebars-registerdecorator-name-helper-deprecated)
- [`partials`](https://handlebarsjs.com/guide/partials.html)

unsupported features are defined with respect to codebase [here](./src/constants/enums/templateEngines/handlebars/ast.ts)

### [`handlebars` block helpers](https://handlebarsjs.com/guide/builtin-helpers.html)

Block syntax, for instance

```hbs
{{#if 0 includeZero=true}}
  <h1>Does render</h1>
{{/if}}
```

defines block keywords (in this case `if`, in `#if` block)

following block helpers are supported

- `with`
- `each`
- `if`
- `unless`
- `ifEquals`
- `unlessEquals`

This feature is expected to improve over time

Supported block helpers are defined [here](./src/constants/enums/templateEngines/handlebars/ast.ts)

### Template validation against workflow

Workflow specification validated against template variable references retrieved from parsed `handlebars` AST, i.e. unmatched variables should return errors

<img src="./resources/png/readme--04-feature-support--01-variable-reference-in-template-resource.png" alt="Comparison - fzf">
<img src="./resources/png/readme--04-feature-support--01-variable-reference-in-workflow-resource.png" alt="Comparison - ChatGPT">

This validation can be skipped by passing `--skip-template-validation` CLI option

### `-u/--unsafe-render` CLI option

TBD

## Motivation

TLDR, radical lazyness. In age where AI does all the shit for engineer, I decided to go to extreme and be lazy even to the point of not typing prompts. Surely, LLM user can offload a lot of what user has to type with LLM skills, etc. On the other hand, with respect to reactiveness and human versatility, I (personally) reached conclusion, that assemblying a skill for everything is a bad idea.

It's a bad idea from my perspective for variety of reasons. Firstly, it completely pollutes codebase, to the point of not being able to manage that many LLM skills. Overusing skills also potentially causes a lot of useless agentic detours. Last but not least, skills are project-bound, i.e. their use is strictly tied to codebases. `templater` strives to provide freedom, with respect to decoupling codebases from what LLMs can perform or can be customized to perform. In other words, if you recognize one pattern in certain project, you don't have to tie any encountered concept from coding journey to a project and rely on LLM to infer it from pile of markdown.

It's an abstract framework shipped with more efficient "cached" thinking. `templater` workspace acts as a cache for ideas / operations, where the cache is buffer between end user who types LLM prompt and prompt textarea, where the prompt is and sent to corresponding API. `templater` workflows, resemble operations that are ready to be performed asap, however the added value for end user, is not having to go through painful process of articulation, or composing the prompt from scratch, in any kind of manner. If there's a viable record that LLM managed to infer something once, then it can be re-used. I expect this to be useful for people who see benefit in DRY engineering principle and potential applicability in their day-to-day ops, namely prompt typing. Alternatively, it could be useful for pimping LLM use in any other area than software projects.. cuz you know.. not everything is supposed to be about code, noamsayin.. So long-story short, I made this..

Not sure what else to add, cause typing this feels like an awkward silence, I'm stuck deciding between "sue me for having an opinion" and weird post-ironic "tadaaaaa" :D

Anyways, shout out to Simba from Lion King, Scooby Doo and Inspector Gadget (namely the original series - i.e. Simba from Lion King 1, original 1969 Hanna-Barbera "Scooby Doo, Where are you" and original 1983 series Inspector Gadget)

But on a srs note, if someone happens to use this at any point (which I would be honestly surprised) feel free to submit feature request and all that stuff

## Roadmap

- Docs improvement - document workflow syntax
- lazy-loading + dynamic terms
- nested workflows
- refactor to some better runtime than `bun` (chosen for proof-of-concept purposes)
- `vim` keybindings + probably other UI framework than `inquirer`
- \+ probably more stuff..
