const configuredArea = import.meta.env.VITE_CYLINDER_AREA_CM2;

/** Área del cilindro de ensayo en cm² (configurable vía VITE_CYLINDER_AREA_CM2 en .env). */
export const CYLINDER_AREA_CM2 =
  configuredArea != null && configuredArea !== ''
    ? Number(configuredArea)
    : 176.175;
