declare module "*.css";
declare module "*.scss";
declare module "*.sass";

// for CSS modules (if you use them)
declare module "*.module.css" {
  const classes: { [key: string]: string };
  export default classes;
}
declare module "*.module.scss" {
  const classes: { [key: string]: string };
  export default classes;
}
