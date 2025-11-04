import { z } from 'zod';

// Схема для регистрации
export const registerUserSchema = z.object({
  email: z.string().email('Некорректный email'),
  fio: z.string().min(3, 'ФИО должно быть не менее 3 символов'),
  dob: z
    .string()
    .regex(
      /^\d{4}-\d{2}-\d{2}$/,
      'Дата рождения должна быть в формате YYYY-MM-DD',
    ),
  password: z
    .string()
    .min(6, 'Пароль должен быть не менее 6 символов')
    .max(32, 'Пароль должен быть не более 32 символов'),
  // Роль не указываем, она по умолчанию 'USER'
});

export const loginUserSchema = z.object({
  email: z.string().email('Некорректный email'),
  password: z.string().min(1, 'Пароль не должен быть пустым'),
});

export type IRegisterUser = z.infer<typeof registerUserSchema>;
export type ILoginUser = z.infer<typeof loginUserSchema>;