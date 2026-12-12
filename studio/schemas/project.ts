import {defineType, defineField, defineArrayMember} from 'sanity'
import {maxText, oneWord, imageCheck, hex, altField} from './rules'

const img = (name: string, title: string, spec: Parameters<typeof imageCheck>[0], description?: string) =>
  defineField({name, title, type: 'image', description, options: {hotspot: true}, fields: [altField], validation: imageCheck(spec)})

const highlights = (max: number) => defineField({
  name: 'highlights', title: 'Words to show in white', type: 'array', of: [{type: 'string'}],
  description: `Copy phrases exactly as written in the text above (up to ${max}).`,
  validation: (r) => r.max(max).warning(`Up to ${max} highlighted phrases look best.`),
})

const heading = (name: string, title: string, big: string, line: string) => defineField({
  name, title, type: 'object', options: {collapsible: true, collapsed: true},
  fields: [
    defineField({name: 'big', title: 'Big grey word', type: 'string', initialValue: big, validation: (r) => [maxText(8, 'The big word')(r), oneWord(r)]}),
    defineField({name: 'line', title: 'White line over it', type: 'string', initialValue: line, validation: maxText(18, 'The white line')}),
  ],
})

export default defineType({
  name: 'project', title: 'Project', type: 'document',
  groups: [
    {name: 'basics', title: 'Basics', default: true}, {name: 'hero', title: 'Top of page'}, {name: 'story', title: 'Story cards'},
    {name: 'output', title: 'Final pictures'}, {name: 'more', title: 'More projects'}, {name: 'seo', title: 'Google & sharing'},
  ],
  fields: [
    // basics
    defineField({name: 'showcaseTitle', title: 'Project name on the iPad (Showcase)', type: 'string', group: 'basics', validation: (r) => [r.required(), maxText(28, 'The project name')(r)]}),
    defineField({name: 'showcaseDescription', title: 'Short line on the iPad', type: 'text', rows: 2, group: 'basics', validation: maxText(95, 'This line')}),
    img('showcaseImage', 'Picture on the iPad (also used in the folders)', {minW: 900, minH: 1250, ratio: 0.72, label: 'this picture'}, 'Tall picture, 1350 × 1875 px.'),
    defineField({name: 'folderName', title: 'Short name (on folders)', type: 'string', group: 'basics', validation: maxText(14, 'The short name')}),
    defineField({name: 'colorLight', title: 'Light colour', type: 'string', group: 'basics', description: 'Used for the folder and glow, e.g. #ff9cc4', validation: hex}),
    defineField({name: 'colorDark', title: 'Dark colour', type: 'string', group: 'basics', description: 'e.g. #d9467f', validation: hex}),
    defineField({name: 'hasPage', title: 'Project page is ready', type: 'boolean', group: 'basics', initialValue: false,
      description: 'Off: "Click Here" shows "Coming soon". On: it opens this project\'s page.'}),
    defineField({name: 'slug', title: 'Page address', type: 'slug', group: 'basics',
      description: 'The end of the web address, e.g. tanishq-diamond-box → yoursite/tanishq-diamond-box. If you change it, the old address keeps working.',
      options: {source: (doc: any) => [doc?.hero?.bigWord, doc?.hero?.title].filter(Boolean).join(' '), maxLength: 60},
      validation: (r) => r.custom((v: any, ctx: any) => (ctx.document?.hasPage && !v?.current ? 'A ready page needs an address.' : true))}),
    defineField({name: 'oldSlugs', title: 'Old addresses (forwarded automatically)', type: 'array', of: [{type: 'string'}], group: 'basics', readOnly: true}),
    // hero
    defineField({name: 'hero', title: 'Top of the page', type: 'object', group: 'hero', fields: [
      defineField({name: 'bigWord', title: 'Big grey word (one word)', type: 'string', validation: (r) => [maxText(8, 'The big word')(r), oneWord(r)]}),
      defineField({name: 'title', title: 'White title over it', type: 'string', validation: maxText(14, 'The title')}),
      defineField({name: 'description', title: 'Short intro under the box', type: 'text', rows: 3, validation: maxText(200, 'The intro')}),
      highlights(3),
      img('image', 'Box picture', {minW: 1800, minH: 1800, ratio: 1, tol: 0.15, cutout: true, label: 'the box picture'}, 'PNG of the box alone (no background, no shadow), square, 2400 × 2400 px.'),
      defineField({name: 'closeups', title: 'Close-up spots for the opening film', type: 'array', validation: (r) => r.length(3).warning('Pick exactly 3 spots.'),
        description: 'Where the opening close-ups zoom in, as a percentage across (x) and down (y) the box picture.',
        of: [defineArrayMember({type: 'object', name: 'spot', fields: [
          defineField({name: 'label', title: 'What it shows', type: 'string'}),
          defineField({name: 'x', title: 'Across (0–100 %)', type: 'number', validation: (r) => r.min(0).max(100)}),
          defineField({name: 'y', title: 'Down (0–100 %)', type: 'number', validation: (r) => r.min(0).max(100)}),
        ], preview: {select: {title: 'label', x: 'x', y: 'y'}, prepare: ({title, x, y}: any) => ({title: title || 'Spot', subtitle: `${x ?? '?'}% across, ${y ?? '?'}% down`})}})]}),
    ]}),
    // story
    heading('storyHeading', 'Story heading', 'Story', 'Behind the box.'),
    defineField({name: 'cards', title: 'Story cards', type: 'array', group: 'story', validation: (r) => r.length(3).warning('The design uses exactly 3 cards.'),
      of: [defineArrayMember({type: 'object', name: 'card', fields: [
        defineField({name: 'title', title: 'Card title', type: 'string', validation: maxText(18, 'The card title')}),
        defineField({name: 'text', title: 'Card text', type: 'text', rows: 4, validation: maxText(220, 'The card text')}),
        highlights(2),
      ]})]}),
    img('storyImage', 'Box picture next to the cards', {minW: 1600, minH: 1380, ratio: 1.16, tol: 0.16, cutout: true, label: 'this picture'}, 'PNG of the box alone, slightly wider than tall, 2400 × 2070 px.'),
    // output
    heading('outputHeading', 'Final pictures heading', 'Output', 'The final renders.'),
    defineField({name: 'outputHint', title: 'Hint under the heading', type: 'string', group: 'output', initialValue: 'Click the render to see it full screen', validation: maxText(40, 'The hint')}),
    defineField({name: 'renders', title: 'Final pictures (3 to 6)', type: 'array', group: 'output', validation: (r) => [r.min(3).warning('Use at least 3.'), r.max(6).warning('Up to 6 look best.')],
      of: [defineArrayMember({type: 'image', options: {hotspot: true}, fields: [altField], validation: imageCheck({minW: 1200, minH: 1708, ratio: 0.703, label: 'each final picture'})})]}),
    // more
    heading('moreHeading', 'More projects heading', 'Projects', 'More to explore.'),
    // seo
    defineField({name: 'seo', title: 'Google & sharing (optional)', type: 'object', group: 'seo',
      description: 'Leave empty to use the top-of-page title, intro and box picture automatically.', fields: [
        defineField({name: 'title', title: 'Google title', type: 'string', validation: maxText(60, 'The Google title')}),
        defineField({name: 'description', title: 'Google summary', type: 'text', rows: 2, validation: maxText(155, 'The summary')}),
        defineField({name: 'image', title: 'Share picture', type: 'image'}),
      ]}),
  ].map((f: any) => ({...f, group: f.group || ({showcaseImage: 'basics', storyHeading: 'story', storyImage: 'story', outputHeading: 'output', moreHeading: 'more'} as any)[f.name]})),
  preview: {select: {title: 'showcaseTitle', media: 'showcaseImage', ready: 'hasPage', slug: 'slug.current'},
    prepare: ({title, media, ready, slug}: any) => ({title, media, subtitle: ready ? `/${slug || ''}` : 'Coming soon'})},
})
