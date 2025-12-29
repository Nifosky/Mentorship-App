// Tell TypeScript how to handle CSS files imported with ?url
declare module "*.css?url" {
  const href: string;
  export default href;
}