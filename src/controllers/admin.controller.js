// src/controllers/admin.controller.js
export const listUsers = async (req, res, next) => {
  try {
    const { User } = req.app.get('models');
    const users = await User.findAll({ order: [['createdAt', 'DESC']] });
    return res.json(users);
  } catch (error) {
    return next(error);
  }
};

// إنشاء مستخدم جديد (للتجارب أو الاستخدام الإداري)
export const createUser = async (req, res, next) => {
  try {
    const { User } = req.app.get('models');
    const { id, phone, name, role, language = 'ar', status = 'active', isActive = true } = req.body;

    // تحقق من الحقول الأساسية
    if (!phone || !role) {
      return res.status(400).json({ message: 'phone and role are required' });
    }

    // تحقق من عدم وجود الرقم مسبقاً
    const existing = await User.findOne({ where: { phone } });
    if (existing) {
      return res.status(400).json({ message: 'User with this phone already exists' });
    }

    const user = await User.create({
      id,
      phone,
      name,
      role,
      language,
      status,
      isActive
    });

    return res.status(201).json({ ok: true, user });
  } catch (error) {
    return next(error);
  }
};

// تحديث مستخدم
export const updateUser = async (req, res, next) => {
  try {
    const { User } = req.app.get('models');
    const { id } = req.params;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    await user.update(req.body);
    return res.json({ ok: true, user });
  } catch (error) {
    return next(error);
  }
};

// حذف مستخدم
export const deleteUser = async (req, res, next) => {
  try {
    const { User } = req.app.get('models');
    const { id } = req.params;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    await user.destroy();
    return res.json({ ok: true, deleted: id });
  } catch (error) {
    return next(error);
  }
};
