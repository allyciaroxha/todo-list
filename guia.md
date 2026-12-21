# Guia de estudo: componentes React reutilizaveis

Este guia resume os conceitos usados no projeto e explica o componente
[InputCheckbox](/home/naksu/Documents/todo-list/todo/src/components/input-checkbox.tsx).
O objetivo nao e decorar codigo, mas entender como os componentes recebem dados,
como reutiliza-los e como passam suas propriedades para elementos HTML.

## 1. O que e um componente

Um componente React e uma funcao que recebe dados e retorna JSX:

```tsx
function Saudacao() {
  return <h1>Ola!</h1>;
}
```

O JSX representa o HTML que sera exibido na tela.

Um componente se torna reutilizavel quando aceita configuracoes externas.
Por exemplo:

```tsx
<InputCheckbox size="md" />
<InputCheckbox disabled />
```

No projeto, `Button`, `Badge`, `InputText` e `InputCheckbox` seguem essa ideia.

## 2. O que sao props

**Props** significa **properties**. Elas sao os dados enviados pelo componente pai
para o componente filho.

Pense em props como os parametros de uma funcao:

```tsx
function Botao({ texto }: { texto: string }) {
  return <button>{texto}</button>;
}

<Botao texto="Salvar" />;
```

As props podem ser:

- texto: `"Nova tarefa"`;
- numeros: `10`;
- booleanos: `true` ou `false`;
- funcoes: `onChange`, `onClick` ou `onSubmit`;
- componentes React: `IconComponent`;
- elementos React: `children`.

Props tem fluxo do pai para o filho. O componente filho nao deve modificar
diretamente os dados recebidos.

## 2.1. Anatomia completa de uma funcao de componente

Esta parte do projeto pode parecer confusa quando lida pela primeira vez:

```tsx
export default function InputCheckbox({
  size,
  disabled,
  className,
  ...props
}: InputCheckboxProps) {
  return (
    <label className={inputCheckboxWrapperVariants({ className })}>
      <input
        type="checkbox"
        className={inputCheckboxVariants({ size, disabled })}
        {...props}
      />
      <Icon
        className={inputCheckboxIconVariants({ size })}
        svg={CheckIcon}
      />
    </label>
  );
}
```

Ela pode ser lida em oito partes.

### 1. `export default`

```tsx
export default function InputCheckbox() {}
```

`export` permite que outro arquivo use o componente.
`default` permite importa-lo sem usar chaves:

```tsx
// App.tsx
import InputCheckbox from "./components/input-checkbox";
```

O mesmo conceito aparece no `InputText`:

```tsx
export default function InputText(...) {}
```

Outros arquivos o importam assim:

```tsx
import InputText from "./components/input-text";
```

Sem `export`, o componente ficaria disponivel apenas no arquivo onde foi criado.

### 2. `function InputCheckbox`

`InputCheckbox` e o nome da funcao React.

```tsx
function InputCheckbox(...) {
  // codigo JavaScript
  return (
    // JSX mostrado na tela
  );
}
```

Quando o arquivo usa:

```tsx
<InputCheckbox />
```

o React executa essa funcao e coloca o JSX retornado no lugar da tag.

Por convencao, componentes usam nomes iniciados com letra maiuscula.
Isso diferencia `<InputCheckbox />` de um elemento HTML como `<input />`.

### 3. `({ size, disabled, className, ...props }`

O parenteses recebe as props enviadas pelo componente pai.
O codigo usa desestruturacao imediatamente:

```tsx
<InputCheckbox size="md" disabled={false} className="mt-2" />
```

Dentro da funcao:

```tsx
// size === "md"
// disabled === false
// className === "mt-2"
```

Cada nome separado tem um significado proprio:

- `size` escolhe a variante visual de tamanho;
- `disabled` escolhe a variante visual e representa o estado nativo;
- `className` recebe classes CSS adicionais para o `label`;
- `...props` guarda todas as propriedades restantes.

Poderia ser escrito sem desestruturacao:

```tsx
export default function InputCheckbox(props: InputCheckboxProps) {
  const size = props.size;
  const disabled = props.disabled;
  const className = props.className;
}
```

A desestruturacao torna o codigo mais curto e deixa claro quais props sao
tratadas manualmente pelo componente.

### 4. `...props`: rest props

`...props` significa "capture todas as props que nao foram separadas".

Se o componente pai enviar:

```tsx
<InputCheckbox
  name="aceitouTermos"
  value="aceito"
  checked={aceito}
  onChange={(event) => setAceito(event.target.checked)}
/>
```

e `size`, `disabled` e `className` nao tiverem sido enviados, o `props` sera:

```tsx
{
  name: "aceitouTermos",
  value: "aceito",
  checked: aceito,
  onChange: (event) => setAceito(event.target.checked),
}
```

O mesmo padrao aparece no `InputText`:

```tsx
export default function InputText({
  size,
  disabled,
  className,
  ...props
}: InputTextProps) {
  return (
    <input
      className={cx(
        inputTextVariants({ size, disabled }),
        textVariants(),
        className,
      )}
      {...props}
    />
  );
}
```

As props separadas controlam o estilo.
O `...props` repassa comportamento e atributos HTML ao elemento final.

### 5. `: InputCheckboxProps`

Esta parte informa ao TypeScript a forma do objeto recebido:

```tsx
}: InputCheckboxProps)
```

Ela esta relacionada a esta interface:

```tsx
interface InputCheckboxProps
  extends VariantProps<typeof inputCheckboxVariants>,
    Omit<React.ComponentProps<"input">, "size" | "disabled"> {}
```

A funcao recebe um objeto que pode conter as variantes do CVA e as props nativas
de um input HTML.

Um exemplo simples seria:

```tsx
interface ExemploProps {
  texto: string;
  ativo?: boolean;
}

function Exemplo({ texto, ativo = false }: ExemploProps) {
  return <p>{ativo ? texto : ""}</p>;
}
```

No projeto, a interface evita escrever manualmente todas as props de um input.
Ela reutiliza `React.ComponentProps<"input">`, que ja inclui props como `name`,
`value`, `checked`, `onChange`, `onBlur`, `disabled`, `required` e `id`.

### 6. `return <label ...>`

O que vem depois de `return` sera renderizado pelo React.

No `InputCheckbox`, o elemento principal nao e um div nem um fragmento.
E um `label`:

```tsx
<label className={inputCheckboxWrapperVariants({ className })}>
```

O `label` agrupa o input e o icone. Clicar no icone ou na area do label tambem
pode ativar o checkbox associado.

A classe do wrapper e criada pelo CVA:

```tsx
export const inputCheckboxWrapperVariants = cva(
  "inline-flex items-center justify-center relative group",
);
```

Se `className` for `"mt-2"`, o `InputCheckbox` passa essa informacao ao helper:

```tsx
inputCheckboxWrapperVariants({ className: "mt-2" });
```

No projeto, no [Button](/home/naksu/Documents/todo-list/todo/src/components/button.tsx),
o `className` tambem e separado e usado no elemento principal:

```tsx
<button className={buttonVariants({ variant, size, disabled })} {...props}>
```

Ja no [Badge](/home/naksu/Documents/todo-list/todo/src/components/badge.tsx),
ele e usado como parte da classe base:

```tsx
badgeVariants({ variant, size, className })
```

Cada componente escolhe como aplicar o `className`.

### 7. `<input ... {...props}>`

Esta linha representa o elemento HTML mais importante:

```tsx
<input
  type="checkbox"
  className={inputCheckboxVariants({ size, disabled })}
  {...props}
/>
```

Ela tem tres responsabilidades.

#### Define o tipo

```tsx
type="checkbox"
```

Garante que o input renderizado sera um checkbox.

#### Define as classes internas

```tsx
className={inputCheckboxVariants({ size, disabled })}
```

O objeto `{ size, disabled }` decide quais classes do CVA serao usadas.

Por exemplo:

```tsx
<InputCheckbox size="md" disabled />
```

gera aproximadamente:

```tsx
<input
  type="checkbox"
  className="...w-5 h-5 rounded-sm ...pointer-events-none"
/>
```

Aqui o `disabled` nao esta sendo separado como JSX:

```tsx
disabled={disabled}
```

Ele e usado apenas pelo CVA. Entretanto, o componente recebe `disabled` tanto
pela interface nativa quanto pela variante. Para desabilitar o input
de fato, seria correto passar o valor para o elemento tambem.

O codigo atual usa a variante para impedir a interacao com
`pointer-events-none`, mas nao esta repassando `disabled={disabled}`.
Como `disabled` nao faz parte de `...props` apos ser separado, o input HTML
continua sem receber o atributo nativo.

Comportamento corrigido poderia ser:

```tsx
<input
  type="checkbox"
  disabled={disabled}
  className={inputCheckboxVariants({ size, disabled })}
  {...props}
/>
```

### Repassa as props restantes

```tsx
{...props}
```

Nao e necessario escrever manualmente todas as propriedades:

```tsx
<input
  name={props.name}
  value={props.value}
  checked={props.checked}
  onChange={props.onChange}
/>
```

O objeto `props` ja contem essas propriedades e pode ser espalhado no input:

```tsx
<input type="checkbox" {...props} />
```

Isso permite uso controlado:

```tsx
const [aceito, setAceito] = useState(false);

<InputCheckbox
  checked={aceito}
  onChange={(event) => setAceito(event.target.checked)}
/>
```

E uso dentro de um formulario:

```tsx
<InputCheckbox {...register("aceitouTermos")} />
```

As propriedades retornadas por `register` chegam ao `props` e sao repassadas
ao input sem que o `InputCheckbox` conheca React Hook Form.

### 8. `<Icon ... />`

O componente renderiza o icone depois do input:

```tsx
<Icon
  className={inputCheckboxIconVariants({ size })}
  svg={CheckIcon}
/>
```

`svg={CheckIcon}` envia o componente SVG para a prop `svg` do `Icon`.

No [Icon](/home/naksu/Documents/todo-list/todo/src/components/icon.tsx):

```tsx
export default function Icon({
  svg: SvgComponent,
  animate,
  className,
  ...props
}: IconProps) {
  return (
    <SvgComponent
      className={iconVariants({ animate, className })}
      {...props}
    />
  );
}
```

A prop `svg` e usada com outro nome: `SvgComponent`.
Depois, esse componente e renderizado.

No projeto isso evita repetir SVG no formato JSX em varios lugares:

```tsx
<Icon svg={TrashIcon} className="fill-green-base" />
<Icon svg={CheckIcon} />
<Icon svg={PencilIcon} />
```

### Props no InputCheckbox

No projeto, o componente foi escrito assim:

```tsx
export default function InputCheckbox({
  size,
  disabled,
  className,
  ...props
}: InputCheckboxProps) {
  return (
    <label>
      <input
        type="checkbox"
        className={inputCheckboxVariants({ size, disabled })}
        {...props}
      />
      <Icon svg={CheckIcon} />
    </label>
  );
}
```

Ao chamar:

```tsx
<InputCheckbox
  name="concluido"
  checked={concluido}
  onChange={(event) => setConcluido(event.target.checked)}
/>
```

- `name`, `checked` e `onChange` estao em `...props`;
- `size`, `disabled` e `className` foram separados para configurar estilos;
- `...props` envia as propriedades restantes para o `<input>` HTML.

## 3. Desestruturacao e rest props

Na definicao da funcao:

```tsx
{
  size,
  disabled,
  className,
  ...props
}
```

O JavaScript retira as propriedades nomeadas e guarda todas as restantes em
`props`.

Exemplo:

```tsx
const dados = {
  size: "md",
  checked: true,
  name: "concluido",
};

const { size, ...props } = dados;

// size === "md"
// props === { checked: true, name: "concluido" }
```

Depois, a extensao JSX `...props` repassa todas essas propriedades:

```tsx
<input {...props} />

// Equivale a:
<input checked={true} name="concluido" />
```

Este padrao deixa o componente agnostico: ele nao precisa conhecer toda biblioteca
que pode usar as propriedades nativas de um `<input>`.

## 4. Tipagem das props

O componente combina props de duas fontes:

```tsx
interface InputCheckboxProps
  extends VariantProps<typeof inputCheckboxVariants>,
    Omit<React.ComponentProps<"input">, "size" | "disabled"> {}
```

Isso significa:

1. `VariantProps<typeof inputCheckboxVariants>` aceita variantes do CVA;
2. `React.ComponentProps<"input">` aceita propriedades nativas do elemento
   `<input>`;
3. `Omit<..., "size" | "disabled">` remove nomes que poderiam conflitar com
   variantes criadas pelo componente.

Como resultado, o TypeScript conhece props como `name`, `checked`,
`defaultChecked`, `onChange`, `onBlur`, `disabled`, `required` e `value`.

No projeto, `Omit` impede que `size` e `disabled` sejam interpretados como
propriedades HTML comuns quando o componente ja as usa como variantes.

### Exemplo de tipagem em outro componente

O `InputText` usa o mesmo padrao:

```tsx
interface InputTextProps
  extends VariantProps<typeof inputTextVariants>,
    Omit<React.ComponentProps<"input">, "size" | "disabled"> {}
```

Entao ele tambem aceita propriedades HTML e repassa `...props` para o input.

## 5. Component props vs. componentes HTML

Este componente e um componente React:

```tsx
<InputCheckbox />
```

Mas internamente ele renderiza elementos HTML:

```tsx
<label>
  <input type="checkbox" />
</label>
```

O `label` envolve o input e torna a area clicavel.

As props podem ter dois objetivos:

- configurar o estilo: `size`, `variant`, `className`;
- configurar o comportamento: `checked`, `onChange`, `name`, `disabled`.

O primeiro objetivo e resolvido pelo componente.
O segundo objetivo e repassado ao elemento HTML.

## 6. Uso isolado: componente nao controlado

No uso nao controlado, o proprio input guarda seu estado. A React nao precisa
atualizar uma variavel a cada clique.

```tsx
<InputCheckbox name="aceito" defaultChecked={false} />
```

`defaultChecked` define o estado inicial.

Isso pode ser usado em um caso simples ou em formularios que recebem o resultado
quando submetidos.

## 7. Uso isolado: componente controlado

No uso controlado, o estado fica em uma variavel do pai.

```tsx
import { useState } from "react";

function Termo() {
  const [aceito, setAceito] = useState(false);

  return (
    <InputCheckbox
      checked={aceito}
      onChange={(event) => setAceito(event.target.checked)}
    />
  );
}
```

Fluxo:

1. `aceito` comeca como `false`;
2. o usuario clica no checkbox;
3. o navegador dispara `onChange`;
4. o codigo atualiza `aceito` com `event.target.checked`;
5. o React renderiza novamente;
6. a prop `checked` passa o novo estado para o input.

## 8. Uso dentro de um formulario

Uma biblioteca de formulario pode preencher `name`, `checked`, `onChange`,
`onBlur` e `ref` automaticamente.

Por exemplo, em React Hook Form:

```tsx
<InputCheckbox {...register("aceitouTermos")} />
```

`register("aceitouTermos")` retorna um conjunto de propriedades que podem ser
repassadas ao componente.

O componente continua sendo reutilizavel porque nao depende diretamente de
React Hook Form:

```tsx
<InputCheckbox {...register("aceitouTermos")} />

<InputCheckbox
  checked={aceito}
  onChange={(event) => setAceito(event.target.checked)}
/>
```

Nos dois casos, as props chegam ao `<input>` pelo `...props`.

Na pratica, basta que o componente aceite o mesmo formato de propriedades que
um input HTML aceita. Ele nao precisa saber se essas propriedades vieram de
`useState`, de React Hook Form ou de outro sistema.

## 9. CVA: variantes visuais

`cva` vem de **Class Variance Authority**. Ele organiza combinacoes de classes
CSS em variantes.

No `InputCheckbox`:

```tsx
export const inputCheckboxVariants = cva(
  "border-2 border-solid",
  {
    variants: {
      size: {
        md: "w-5 h-5 rounded-sm",
      },
      disabled: {
        true: "pointer-events-none",
      },
    },
    defaultVariants: {
      size: "md",
      disabled: false,
    },
  },
);
```

Uso:

```tsx
inputCheckboxVariants({ size: "md", disabled: true });
```

O resultado sera uma string contendo as classes correspondentes.

### VariantProps

```tsx
VariantProps<typeof inputCheckboxVariants>
```

Extrai do CVA quais variantes existem e quais valores elas aceitam:

```tsx
size?: "md";
disabled?: boolean;
```

Assim, o TypeScript impede valores invalidos e oferece o autocomplete.

## 10. className

`className` representa a lista de classes CSS de um elemento React.

No `InputCheckbox`, ele e separado das demais props para ser aplicado ao
`<label>`:

```tsx
<label className={inputCheckboxWrapperVariants({ className })}>
```

As classes passadas pelo pai podem ser combinadas com classes do componente.
No projeto, os componentes baseados em CVA fazem essa combinacao em diferentes
niveis:

```tsx
<InputCheckbox className="mt-4" />
<InputText className="w-full" />
<Button className="mt-2">Salvar</Button>
```

## 11. Como o Icon recebe o SVG

O componente `Icon` recebe um componente SVG como prop:

```tsx
interface IconProps extends React.ComponentProps<"svg"> {
  svg: React.FC<React.ComponentProps<"svg">>;
}
```

Dentro dele:

```tsx
export default function Icon({
  svg: SvgComponent,
  className,
  ...props
}: IconProps) {
  return (
    <SvgComponent
      className={iconVariants({ animate, className })}
      {...props}
    />
  );
}
```

No `InputCheckbox`:

```tsx
import CheckIcon from "../assets/icons/check.svg?react";

<Icon svg={CheckIcon} />;
```

- `CheckIcon` e um componente criado pelo plugin `vite-plugin-svgr`;
- `?react` transforma o arquivo SVG em componente React;
- `svg` recebe esse componente;
- `Icon` renderiza o componente recebido.

## 12. Tailwind peer e peer-checked

O CSS do checkbox usa o estado nativo do input:

```tsx
<input type="checkbox" className="peer" />
<Icon className="peer-checked:block" />
```

O elemento marcado com `peer` informa o estado para elementos seguintes.
`peer-checked:block` faz uma classe ser aplicada quando o input estiver marcado.

Atencao ao nome correto da classe Tailwind:

```tsx
hidden peer-checked:block
```

O nome correto e `hidden`, com dois `d`.

Neste componente o estado visual vem do proprio checkbox. Nao e necessario criar
um `useState` somente para mostrar ou esconder o icone.

## 13. Ref

Uma `ref` permite acesso direto ao elemento DOM.

O componente pode aceitar uma ref e repassa-la ao input:

```tsx
interface InputCheckboxProps
  extends React.ComponentProps<"input"> {}

export default function InputCheckbox(props: InputCheckboxProps) {
  return <input type="checkbox" {...props} />;
}
```

Com React 19, uma `ref` pode ser passada como uma prop normal em varios
componentes de funcao.

Em React 18 e anteriores, bibliotecas costumavam usar `forwardRef`:

```tsx
import { forwardRef } from "react";

export const InputCheckbox = forwardRef<
  HTMLInputElement,
  InputCheckboxProps
>((props, ref) => {
  return <input type="checkbox" ref={ref} {...props} />;
});
```

Em formulários, `ref` permite que a biblioteca encontre ou foque o campo.
Em estado isolado, ela nao costuma ser necessaria.

## 14. Resumo do fluxo

```text
Componente pai
  |
  | props: checked, onChange, name, disabled, className...
  v
InputCheckbox
  |
  | separa size, disabled e className
  | junta e aplica as variantes do CVA
  | repassa o restante em ...props
  v
<input type="checkbox" ...props />
```

No pai, o codigo decide como o estado sera gerenciado.
No componente, a logica decide como o input sera estilizado e como o icon sera
configurado.

## 15. Erros para observar no projeto

### Importacao SVG incorreta

Como o componente esta em `src/components`, o caminho precisa subir para `src`:

```tsx
import CheckIcon from "../assets/icons/check.svg?react";
```

`./assets` procuraria em `src/components/assets`.

### Variavel do CSS escrita incorretamente

Use `appearance-none`, nao `appearence-none`:

```tsx
"appearance-none peer ..."
```

Use `hidden`, nao `hiden`:

```tsx
"hidden peer-checked:block ..."
```

### Props nativas nao repassadas

Se este trecho desaparecer:

```tsx
<input {...props} />
```

o componente deixa de aceitar e aplicar props como `name`, `checked`,
`onChange`, `onBlur`, `disabled` e `value`.

## 16. Checklist de estudo

Quando ler um componente novo, procure estas partes:

- quais props ele recebeu;
- quais props sao variantes visuais;
- quais props sao repassadas ao elemento HTML;
- qual elemento HTML o componente final renderiza;
- se o estado e controlado pelo pai ou pelo proprio input;
- se o componente usa `children`;
- se o componente recebe outro componente como prop;
- se o componente usa `ref`;
- se o codigo usa CVA ou apenas classes CSS.
