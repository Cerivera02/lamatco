/** Columna de soft delete: NULL = visible, fecha = eliminado. */
export const SOFT_DELETE_COLUMN = 'is_deleted';

export const SOFT_DELETE_FILTER = `${SOFT_DELETE_COLUMN} IS NULL`;

export const SOFT_DELETE_SET = `${SOFT_DELETE_COLUMN} = NOW()`;
