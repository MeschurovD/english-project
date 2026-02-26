import mongoose, { Schema, model, models } from 'mongoose';

const userSchema = new Schema(
  {
    email: {
      type: String,
      unique: true,
      required: [true, 'Email обязателен'],
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Неверный формат email'],
    },
    password: {
      type: String,
      required: [true, 'Пароль обязателен'],
      select: false, // По умолчанию не возвращаем пароль в запросах
    },
    // В будущем тут можно хранить настройки, уровень языка и т.д.
  },
  { timestamps: true }
);

export const User = models.User || model('User', userSchema);