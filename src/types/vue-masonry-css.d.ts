declare module 'vue-masonry-css' {
  import { DefineComponent } from 'vue'
  const component: DefineComponent<{
    cols?: number | { [key: string]: number }
    gutter?: number | string | { [key: string]: number | string }
  }>
  export default component
}
