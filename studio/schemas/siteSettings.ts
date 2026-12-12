import {defineType, defineField} from 'sanity'
const url = (r: any) => r.uri({scheme: ['https']})
export default defineType({
  name: 'siteSettings', title: 'Site settings', type: 'document',
  fields: [
    defineField({name: 'email', title: 'Contact email', type: 'string', validation: (r) => r.email()}),
    defineField({name: 'behance', title: 'Behance link', type: 'url', validation: url}),
    defineField({name: 'linkedin', title: 'LinkedIn link', type: 'url', validation: url}),
    defineField({name: 'instagram', title: 'Instagram link', type: 'url', validation: url}),
    defineField({name: 'aboutPath', title: 'Address of the About section', type: 'slug', initialValue: {current: 'about-me'}}),
    defineField({name: 'showcasePath', title: 'Address of the Showcase section', type: 'slug', initialValue: {current: 'showcase'}}),
    defineField({name: 'connectPath', title: 'Address of Let\'s Connect', type: 'slug', initialValue: {current: 'lets-connect'}}),
    defineField({name: 'siteTitle', title: 'Google title of the main page', type: 'string'}),
    defineField({name: 'siteDescription', title: 'Google summary of the main page', type: 'text', rows: 2}),
    defineField({name: 'shareImage', title: 'Share picture of the main page', type: 'image'}),
  ],
  preview: {prepare: () => ({title: 'Site settings'})},
})
