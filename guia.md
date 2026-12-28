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

## 17. Atualizacoes recentes: Skeleton e estado de carregamento

As mudancas locais mais recentes adicionaram um estado de carregamento a alguns
componentes. A ideia e mostrar uma forma cinza animada enquanto o conteudo real
esta sendo carregado.

O componente reutilizavel esta em `src/components/skeleton.tsx`:

```tsx
export const skeletonVariants = cva(
  "animate-pulse bg-gray-200 pointer-events-none",
  {
    variants: {
      rounded: {
        sm: "rounded-sm",
        lg: "rounded-lg",
        full: "rounded-full",
      },
    },
    defaultVariants: {
      rounded: "lg",
    },
  },
);

export default function Skeleton({ rounded, className, ...props }: SkeletonProps) {
  return <div className={skeletonVariants({ rounded, className })} {...props} />;
}
```

- `animate-pulse` cria a animacao de pulsacao;
- `bg-gray-200` define a cor-base do placeholder;
- `pointer-events-none` impede que o placeholder intercepte cliques;
- `rounded` escolhe o formato do canto;
- `className` permite adicionar dimensoes, por exemplo `h-6` ou `w-96`;
- `...props` repassa outras propriedades para o `div`.

O `Skeleton` tambem pode ser usado diretamente. No `App.tsx`, os exemplos atuais
incluem:

```tsx
<Skeleton className="h-6" />
<Skeleton className="w-96 h-6" />
```

O componente tem apenas altura no primeiro exemplo. No segundo, tem largura e
altura. A dimensao e fornecida por `className`; o `Skeleton` nao fixa uma
dimensao para todos os usos.

### A prop `loading`

`Badge`, `ButtonIcon` e `InputCheckbox` agora declaram uma prop opcional:

```tsx
loading?: boolean;
```

O `?` indica que ela nao e obrigatoria. Quando e `true`, o componente retorna um
`Skeleton` em vez da sua aparencia normal. Por exemplo, no `Badge`:

```tsx
if (loading) {
  return (
    <Skeleton
      rounded="full"
      className={cx(
        badgeVariants({ variant: "none" }),
        badgeSkeletonVariants({ size }),
        className,
      )}
    />
  );
}
```

Quando `loading` e verdadeiro, o codigo sai da funcao com `return` imediatamente.
O JSX normal do badge, que aparece mais abaixo na funcao, nao e renderizado.
`variant: "none"` evita aplicar a cor normal do badge ao placeholder; as classes
de dimensao vem de `badgeSkeletonVariants`.

O mesmo padrao foi aplicado a `ButtonIcon` e `InputCheckbox`:

```tsx
<ButtonIcon icon={TrashIcon} loading />
<InputCheckbox loading />
<Badge loading>5</Badge>
```

Um atributo booleano pode ser passado sem escrever `={true}`. Assim:

```tsx
<Badge loading />
```

equivale a:

```tsx
<Badge loading={true} />
```

Sem `loading`, ou com `loading={false}`, o componente renderiza seu conteudo
normal.

### Variantes `none`

Nos tres componentes, foi adicionada uma variante chamada `none`, por exemplo:

```tsx
variant: {
  none: "",
  primary: "bg-green-light",
  secondary: "bg-pink-light",
}
```

`none` nao significa que o componente inteiro desaparece. Significa que aquela
variante nao acrescenta classes daquela categoria. No estado de carregamento,
ela permite reaproveitar a estrutura e as dimensoes do componente sem herdar a
cor ou o estilo visual normal.

### `cx` no Badge

`cx` do CVA combina classes que podem vir de varias fontes:

```tsx
cx(
  badgeVariants({ variant: "none" }),
  badgeSkeletonVariants({ size }),
  className,
)
```

Aqui, as classes combinadas sao o estilo-base do badge sem cor, as dimensoes do
placeholder e as classes extras passadas por quem usa o componente.

### Como o App demonstra o loading

O `App.tsx` mostra lado a lado os componentes normais e os carregando:

```tsx
<Badge variant="secondary">5</Badge>
<Badge loading>5</Badge>

<ButtonIcon icon={TrashIcon} />
<ButtonIcon icon={TrashIcon} loading />

<InputCheckbox />
<InputCheckbox loading />
```

Esses trechos sao uma demonstracao visual dos componentes. Eles nao conectam o
loading a uma requisicao real; o estado esta sendo escolhido manualmente pela
prop `loading`.

### Observacoes sobre o estado atual do codigo

- Quando `loading` e `true`, o componente substitui o elemento funcional por um
  `Skeleton`. O placeholder nao recebe automaticamente todas as props do botao,
  input ou badge real.
- `Skeleton` recebe as propriedades que o proprio componente passa a ele. Por
  exemplo, `className` e dimensoes sao aplicados; `name`, `onChange` ou `onClick`
  nao devem ser esperados no placeholder.
- Em `Badge` e `InputCheckbox`, `...props` e desestruturado, mas o caminho de
  renderizacao normal atual nao o espalha no elemento HTML. Isso significa que,
  embora a interface aceite props HTML, elas nao estao sendo aplicadas pelo JSX
  atual desses dois componentes. Compare com `ButtonIcon`, que usa
  `<button ... {...props}>`.
- Em `InputCheckbox`, `disabled` e usado para escolher classes, mas foi separado
  de `...props` e nao e passado como `disabled={disabled}` ao `<input>`. A classe
  `pointer-events-none` afeta interacao por ponteiro, mas nao substitui o
  atributo nativo `disabled` em todos os comportamentos.
- A classe do icone no codigo atual esta escrita como `hiden`; Tailwind espera
  `hidden`. Portanto, confira essa grafia se o icone aparecer quando o checkbox
  estiver desmarcado.

Esses pontos descrevem o codigo atual para facilitar o estudo; nao alteram o
comportamento nem corrigem os componentes.

## 18. Card e Container no projeto

O `App.tsx` atual envolve o conteudo com `<Container>` e demonstra um `<Card>`:

```tsx
<Container>
  <Card size="md">Ola mundo</Card>
</Container>
```

No `Container`, o tamanho `md` e padrao e aplica largura maxima e espacamento
lateral:

```tsx
size: {
  md: "max-w-[31.5rem] px-2",
},
defaultVariants: {
  size: "md",
},
```

O `mx-auto` esta fora das variantes, entao e aplicado sempre para centralizar o
container horizontalmente.

No `Card`, o visual base (borda, cantos, fundo e sombra) nao define padding. O
padding e opcional:

```tsx
size: {
  none: "",
  md: "p-5",
},
defaultVariants: {
  size: "none",
},
```

Entao `<Card>` usa `none` por padrao e `<Card size="md">` pede explicitamente
`p-5`. O exemplo no `App.tsx` escolhe esse padding.

Ambos os componentes recebem `children`, `className` e as props nativas de
`div`; tambem aceitam `as` para renderizar outra tag HTML. Internamente, usam
`React.createElement(as, props, children)`. Isso cria dinamicamente a tag
escolhida sem duplicar o componente para `div`, `section` ou outra tag:

```tsx
<Card as="section" size="md">
  Conteudo da secao
</Card>
```

## 19. React Router: SPA, rotas aninhadas e Outlet

React Router ja foi adicionado como dependencia e conectado ao `App.tsx`. Esta
secao explica primeiro o conceito e, mais abaixo, mostra como ele esta sendo
usado no projeto.

### O que significa SPA

SPA e a sigla de **Single-Page Application** (aplicacao de pagina unica). O app
carrega a pagina principal e, ao navegar com os componentes de navegacao do
React Router, troca a tela renderizada pelo React sem pedir ao navegador para
carregar um documento HTML totalmente novo a cada rota.

O endereco na barra ainda muda. Por exemplo, de `/` para `/about`. O Router
observa a URL e escolhe qual componente renderizar. Assim, "continuar na mesma
pagina" quer dizer que o documento principal nao e recarregado em cada
navegacao; nao quer dizer que a URL fique igual ou que todo o conteudo da tela
permaneca igual.

O `BrowserRouter` fornece o contexto de navegacao para o restante da aplicacao.
No codigo atual, ele envolve as rotas dentro do `App.tsx`:

```tsx
// App.tsx
import { BrowserRouter } from "react-router";

function App() {
  return (
    <BrowserRouter>
      {/* Routes e Route ficam aqui */}
    </BrowserRouter>
  );
}
```

O `main.tsx` continua responsavel por montar `<App />` na raiz React; o router
nao foi colocado nele neste projeto.

### O que o exemplo de `<Routes>` representa

O codigo da imagem descreve uma arvore de rotas:

```tsx
<Routes>
  <Route index element={<Home />} />
  <Route path="about" element={<About />} />

  <Route element={<AuthLayout />}>
    <Route path="login" element={<Login />} />
    <Route path="register" element={<Register />} />
  </Route>

  <Route path="concerts">
    <Route index element={<ConcertsHome />} />
    <Route path=":city" element={<City />} />
    <Route path="trending" element={<Trending />} />
  </Route>
</Routes>
```

Uma rota descreve qual elemento mostrar para um caminho. A rota `index` e a
pagina padrao daquele nivel: a primeira e a pagina inicial (`/`); dentro de
`concerts`, a rota index corresponde a `/concerts`.

O `:` em `:city` indica um parametro variavel. Portanto, `/concerts/paris` pode
usar o componente `City`, recebendo `paris` como valor do parametro.
`trending` e um caminho fixo e corresponde a `/concerts/trending`.

As rotas login e register estao aninhadas sob uma rota que usa `AuthLayout`.
Como a rota de layout nao declara um `path`, ela agrupa essas paginas sem
acrescentar um segmento de URL. O caminho efetivo continua sendo `/login` ou
`/register`.

### O que faz `<Outlet />`

Uma rota pai pode renderizar partes fixas do layout e deixar um espaco para a
pagina filha. Esse espaco e `<Outlet />`:

```tsx
import { Outlet } from "react-router";

function AuthLayout() {
  return (
    <div>
      <header>Area de autenticacao</header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
```

Ao abrir `/login`, o React Router renderiza o `AuthLayout` e coloca `<Login />`
no lugar do `<Outlet />`. Ao abrir `/register`, mantem o mesmo layout e coloca
`<Register />` nesse mesmo espaco.

Uma analogia: o layout e uma moldura que nao muda; o Outlet e o espaco dentro
dela onde entra a pagina correspondente a rota atual.

Para isso funcionar, a rota pai precisa renderizar o layout:

```tsx
<Route element={<AuthLayout />}>
  <Route path="login" element={<Login />} />
  <Route path="register" element={<Register />} />
</Route>
```

Se um componente pai nao precisa renderizar um layout, rotas podem ser
agrupadas sem um elemento visual. No exemplo de `concerts`, a rota pai agrupa
caminhos que compartilham o prefixo `/concerts`; as rotas filhas escolhem qual
conteudo aparece.

### `<Outlet />` nao e o mecanismo da SPA

O Outlet resolve **onde renderizar a rota filha dentro do layout pai**. A
navegacao sem recarregar o documento e feita pelo sistema de roteamento do
cliente. Sao conceitos relacionados, mas nao iguais:

- **SPA / navegacao do cliente:** o Router acompanha a URL e troca a rota sem
  recarregar a pagina inteira;
- **rotas aninhadas:** descrevem relacoes entre um layout e suas paginas;
- **Outlet:** indica o ponto do layout onde aparece a rota filha selecionada.

Para navegar dentro da SPA, normalmente usa-se `Link`/`NavLink` do Router, em vez
de um link HTML comum que inicia uma navegacao completa:

```tsx
<Link to="/about">Sobre</Link>
```

Neste projeto, os imports usados sao de `react-router`.

## 20. O que mudou recentemente no projeto

As mudancas locais recentes comecaram a transformar o projeto de uma pagina de
demonstracao unica em uma aplicacao com paginas e navegacao:

- `App.tsx` agora configura o React Router;
- `page-home.tsx` e a pagina para a rota inicial;
- `page-components.tsx` guarda a demonstracao visual dos componentes;
- `layout-main.tsx` contem o cabecalho, o espaco da pagina atual e a navegacao
  do rodape;
- `card.tsx`, `container.tsx` e `icon.tsx` mudaram a forma de importar alguns
  tipos e a funcao `createElement` do React. O comportamento desses componentes
  nao mudou por causa dessa troca de sintaxe.

### A arvore de componentes que o Router monta

O `App.tsx` atual tem esta estrutura, simplificada:

```tsx
<BrowserRouter>
  <Routes>
    <Route element={<LayoutMain />}>
      <Route index element={<PageHome />} />
      <Route path="/components" element={<PageComponents />} />
    </Route>
  </Routes>
</BrowserRouter>
```

Leia de fora para dentro:

1. **`BrowserRouter`** disponibiliza o contexto que permite ao Router ler e
   atualizar o endereco do navegador.
2. **`Routes`** examina o endereco atual e escolhe a rota que corresponde.
3. **`Route element={<LayoutMain />}`** e a rota pai. Ela nao tem `path`,
   portanto serve como um layout compartilhado sem acrescentar um segmento
   proprio ao endereco.
4. **`Route index`** e a pagina filha padrao desse layout: corresponde a `/` e
   mostra `PageHome`.
5. **`Route path="/components"`** corresponde a `/components` e mostra
   `PageComponents`.

Essa arvore descreve relacao de pai/filho na renderizacao. O componente pai
`LayoutMain` pode renderizar sua propria estrutura e, dentro dela, abrir um
espaco para o filho.

### O que acontece dentro de `LayoutMain`

O layout atual tem, em ordem:

```tsx
<>
  <Container as="header">Ola mundo - HEADER</Container>
  <main>
    <Outlet />
  </main>
  <footer>
    <nav>
      <NavLink to="/">Tarefas</NavLink>
      <NavLink to="/components">Componentes</NavLink>
    </nav>
  </footer>
</>
```

O Fragment (`<>...</>`) agrupa varios elementos sem criar uma tag extra ao redor
deles. O cabecalho e o rodape sao partes fixas do layout. O `<Outlet />` e o
ponto variavel dentro do `<main>`.

Pense no layout como uma moldura:

```text
LayoutMain
├── Header                 fica no lugar
├── Main
│   └── Outlet             recebe a pagina escolhida
└── Footer com navegacao   fica no lugar
```

O `<Outlet />` nao e uma pagina e nao escolhe sozinho qual pagina mostrar. Ele
e um marcador do React Router. A escolha e feita pelas rotas em `App.tsx`; o
Router renderiza o componente da rota filha exatamente onde encontra o Outlet.

### Passo a passo ao abrir `/`

1. `BrowserRouter` le o endereco `/`.
2. `Routes` encontra a rota pai `LayoutMain`.
3. Entre os filhos do layout, encontra a rota `index`.
4. A rota index seleciona `<PageHome />`.
5. React Router renderiza `LayoutMain`; no lugar de `<Outlet />`, coloca
   `<PageHome />`.

O resultado visual pode ser imaginado assim:

```tsx
<>
  <Container as="header">Ola mundo - HEADER</Container>
  <main>
    <PageHome />
  </main>
  <footer>{/* links de navegacao */}</footer>
</>
```

### Passo a passo ao abrir `/components`

1. `BrowserRouter` le o endereco `/components`.
2. `Routes` encontra a rota pai `LayoutMain`.
3. Encontra a rota filha com `path="/components"`.
4. A rota seleciona `<PageComponents />`.
5. O mesmo layout e renderizado, mas o Outlet agora recebe
   `<PageComponents />`.

Em forma simplificada:

```tsx
<>
  <Container as="header">Ola mundo - HEADER</Container>
  <main>
    <PageComponents />
  </main>
  <footer>{/* links de navegacao */}</footer>
</>
```

Portanto, ao trocar de rota, `PageHome` e `PageComponents` ocupam o mesmo
espaco, um de cada vez. O cabecalho e o rodape continuam sendo parte do
`LayoutMain`; nao e necessario copia-los para cada page component.

### O papel dos `NavLink`

No `LayoutMain`, os links estao assim:

```tsx
<NavLink to="/">Tarefas</NavLink>
<NavLink to="/components">Componentes</NavLink>
```

`to` informa o destino. `NavLink` usa a navegacao do React Router: atualiza o
endereco e solicita que as rotas sejam reavaliadas sem recarregar o documento
inteiro. Como resultado, o conteudo do Outlet muda para a page correspondente.

### O que cada page component faz

`PageHome` e atualmente simples:

```tsx
export default function PageHome() {
  return <Container>PAGINA HOME!</Container>;
}
```

`PageComponents` contem os exemplos visuais de `Text`, `Icon`, `Badge`,
`Button`, inputs, `Card` e `Skeleton`. Esse conteudo estava anteriormente no
`App.tsx`; agora foi separado para que `App` cuide da configuracao das rotas e
cada page cuide do conteudo da sua pagina.

As pages nao precisam importar nem renderizar o `<Outlet />`. Elas sao os
componentes que entram dentro dele. O Outlet pertence ao layout pai.

### Layout pai nao significa pagina fixa

O `LayoutMain` nao e uma alternativa ao `PageHome` nem ao `PageComponents`.
Ele e uma camada compartilhada que envolve as duas:

```text
LayoutMain + PageHome       quando o caminho e /
LayoutMain + PageComponents quando o caminho e /components
```

Se uma page nao estiver dentro de uma rota filha do layout, ela nao sera
colocada nesse Outlet. Se um layout tiver mais de um nivel de rotas aninhadas,
cada layout pai que precisa mostrar seu filho tambem deve ter seu proprio
`<Outlet />`.
