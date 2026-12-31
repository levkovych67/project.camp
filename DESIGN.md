# Проєкт Табір: дизайн-система

Айдентика знята 31 грудня 2026 із соцмереж табору (Instagram, TikTok, Telegram: @project0_0camp) і старого
сайту projectcamp.fun.

## How to read this file

This file is the single source of truth for this product's visual design. It works for any person
or coding agent, with no special tool.

1. Before any visual work, read `Rules` and the JSON block in `Tokens`.
2. Take every colour, font, size, spacing, radius, shadow and timing from `Tokens`. Tokens beat prose.
3. Use roles (`color.<mode>.<role>`) and `component.*`. Palette entries are raw material for roles.
4. `{path.to.token}` is a reference. `{color.x}` means role `x` in the active mode.
5. If no token fits, add one here with its reason in the same change, then use it, and report it.
6. `Rules` are hard constraints. If code disagrees with this file, report the mismatch and follow
   this file unless the person says otherwise.
7. In media without CSS variables (email, PDF, native), write the resolved literal values and use
   each font's `fallback` when the webfont cannot load.

## Direction

Сторінка виглядає як стрічка табору: живе фото, а поверх нього хтось помалював фломастером. Три матеріали:
білий аркуш, чорнильна лінія вепра з аватара, справжні знімки зі змін. Система відкидає вигляд турагенції:
зелень «під природу», стокових дітей, пастельні картки.

## Color

Аркуш білий, бо білий фон мають аватар і мальовані дописи. Колір приходить лише з фломастера, фото і 3D-сцен.

- **Чорнило** (`text`): лінія вепра, текст, головні кнопки.
- **Рожевий** (`accent`): фірмовий колір старого сайту, колір вепра. На ньому стоїть лише чорнило, не білий.
- **Ягідний** (`link`, `focus`): темний родич рожевого для посилань і вибраних станів, бо рожевий текст на
  білому не проходить контраст.
- **Жовтий, помаранчевий, фіолетовий, зелений, бірюзовий**: фломастери для мальованих літер, малюнків і полів
  3D-сцен. Звичайний текст ними не пишемо.

## Typography

Geologica з рукописною віссю `CRSV` у заголовках лишилась від попередньої версії сайту: кирилиця повна, голос
живий. Назва табору й назви чотирьох цінностей намальовані фломастером (`Lettering`), як
у дописах про зимові зміни. Решта заголовків шрифтова.

## Layout

Вміст не ширший за `{space.content-max}`. Фото й 3D-сцени стоять плитками впритул, з проміжком `{space.tile}`,
як сітка профілю. Плитка фото має пропорцію 3:4, подвійна 3:2, тому ряд завжди рівний.

## Depth and Shape

Плитки мають прямі кути, як у сітці профілю. Круглими лишаються тільки елементи керування. Глибину дають
справжні 3D-сцени й малюнок, що виходить за край фото. Тіней немає. Тіла в 3D обведені чорнилом (`ink.ts`), а
веприк є в кожній сцені цінності.

## Motion

Вепр на першому екрані домальовується лініями й повертає морду за вказівником. Решта руху живе у 3D-сценах
цінностей. За `prefers-reduced-motion` вепр намальований одразу і не рухається.

## Components

Головна дія екрана рожева, решта кнопок чорнильні. Іконки (`InkIcon`) намальовані тією самою круглою лінією,
що й вепр. Малюнки поверх фото (`Doodle`) частково виходять за край плитки.

## Rules

- Do: бери лінії вепра лише з `src/shared/brand/boar.ts`, вони зняті з оригінального лого.
- Do: став `accent` на одну дію екрана.
- Do: перевіряй дозвіл батьків на кожне нове фото дитини.
- Don't: не публікуй фото дітей у купальниках чи без згоди.
- Don't: не пиши білим по `accent`.
- Don't: не використовуй стокові або згенеровані фото людей.
- Don't: не додавай тіні й градієнти.
- Don't: не став більш як один малюнок на фото. Група однакових знаків (зірки, ноти, серця) — це один малюнок.
- Don't: не закривай малюнком чи вепром обличчя людей.

## Tokens

```json
{
  "format": "design-system/1",
  "name": "Проєкт Табір",
  "palette": {
    "paper": "#FFFFFF",
    "ink": "#151213",
    "graphite": "#5E5559",
    "haze": "#F6F2F4",
    "pencil": "#E4DCE0",
    "pencil-strong": "#A8999F",
    "boar": "#E6398B",
    "boar-pale": "#FF7DB5",
    "berry": "#7A1244",
    "marker-yellow": "#FFC53D",
    "marker-violet": "#8B5CF6",
    "marker-orange": "#FF7A3D",
    "marker-green": "#3AA36A",
    "marker-blue": "#1FAEBD",
    "tusk": "#FFF4D9",
    "alarm": "#B42318",
    "alarm-pale": "#FDE9E7",
    "caution": "#8A5A00"
  },
  "color": {
    "light": {
      "bg": "{palette.paper}",
      "surface": "{palette.haze}",
      "text": "{palette.ink}",
      "text-muted": "{palette.graphite}",
      "border": "{palette.pencil}",
      "border-strong": "{palette.pencil-strong}",
      "accent": "{palette.boar}",
      "accent-pale": "{palette.boar-pale}",
      "on-accent": "{palette.ink}",
      "link": "{palette.berry}",
      "on-link": "{palette.paper}",
      "focus": "{palette.berry}",
      "danger": "{palette.alarm}",
      "danger-surface": "{palette.alarm-pale}",
      "warning": "{palette.caution}",
      "marker-yellow": "{palette.marker-yellow}",
      "marker-violet": "{palette.marker-violet}",
      "marker-orange": "{palette.marker-orange}",
      "marker-green": "{palette.marker-green}",
      "marker-blue": "{palette.marker-blue}",
      "tusk": "{palette.tusk}"
    }
  },
  "contrast": [
    ["text-muted", "bg", 4.5],
    ["text-muted", "surface", 4.5],
    ["text", "surface", 4.5],
    ["link", "bg", 4.5],
    ["link", "surface", 4.5],
    ["on-link", "link", 4.5],
    ["danger", "bg", 4.5],
    ["danger", "danger-surface", 4.5],
    ["warning", "bg", 4.5]
  ],
  "font": {
    "display": { "family": "Geologica", "fallback": "system-ui, sans-serif", "cyrillic": true }
  },
  "type": {
    "h1": { "font": "{font.display}", "size": "clamp(2.1rem, 5.4vw, 4rem)", "weight": 800, "lineHeight": 1, "tracking": "-0.03em" },
    "h2": { "font": "{font.display}", "size": "clamp(1.6rem, 3vw, 2.4rem)", "weight": 800, "lineHeight": 1.1, "tracking": "-0.02em" },
    "lead": { "font": "{font.display}", "size": "clamp(1.05rem, 1.5vw, 1.3rem)", "weight": 350, "lineHeight": 1.45 },
    "body": { "font": "{font.display}", "size": "1.0625rem", "weight": 350, "lineHeight": 1.5 }
  },
  "space": {
    "tile": "4px",
    "sm": "16px",
    "md": "24px",
    "lg": "clamp(28px, 4vw, 56px)",
    "xl": "clamp(48px, 8vw, 96px)",
    "content-max": "1240px"
  },
  "radius": {
    "tile": "0px",
    "pill": "999px"
  },
  "motion": {
    "fast": "150ms",
    "draw": "1800ms",
    "ease": "cubic-bezier(0.2, 0, 0, 1)"
  },
  "component": {
    "button-primary": {
      "bg": "{color.accent}",
      "text": "{color.on-accent}",
      "radius": "{radius.pill}",
      "minHeight": "60px",
      "hover": { "bg": "{color.text}", "text": "{color.bg}" },
      "focus": { "outline": "3px solid {color.focus}", "outlineOffset": "2px" }
    },
    "button": {
      "bg": "{color.text}",
      "text": "{color.bg}",
      "radius": "{radius.pill}",
      "minHeight": "56px",
      "hover": { "bg": "{color.link}", "text": "{color.on-link}" },
      "focus": { "outline": "3px solid {color.focus}", "outlineOffset": "2px" }
    },
    "photo-tile": {
      "radius": "{radius.tile}",
      "gap": "{space.tile}"
    }
  }
}
```
