export const getMe = async (req, res, next) => {
  try {
    const { User, RiderProfile, DriverProfile, AdminProfile } = req.app.get('models');

    const user = await User.findByPk(req.user.id, {
      include: [
        { model: RiderProfile, as: 'riderProfile' },
        { model: DriverProfile, as: 'driverProfile' },
        { model: AdminProfile, as: 'adminProfile' }
      ]
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json(user);
  } catch (error) {
    return next(error);
  }
};

export const updateMe = async (req, res, next) => {
  try {
    const { User } = req.app.get('models');
    const { name, language } = req.body;

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.update({ name, language });
    return res.json({ ok: true, user });
  } catch (error) {
    return next(error);
  }
};

export const createDriverProfile = async (req, res, next) => {
  try {
    const { DriverProfile } = req.app.get('models');

    const driverProfile = await DriverProfile.create({
      ...req.body,
      userId: req.user.id
    });

    return res.status(201).json(driverProfile);
  } catch (error) {
    return next(error);
  }
};

export const createRiderProfile = async (req, res, next) => {
  try {
    const { RiderProfile } = req.app.get('models');

    const riderProfile = await RiderProfile.create({
      ...req.body,
      userId: req.user.id
    });

    return res.status(201).json(riderProfile);
  } catch (error) {
    return next(error);
  }
};

export const getRiderProfile = async (req, res, next) => {
  try {
    const { RiderProfile, User } = req.app.get('models');
    const riderProfile = await RiderProfile.findByPk(req.params.id, {
      include: [{ model: User, as: 'user' }]
    });

    if (!riderProfile) {
      return res.status(404).json({ message: 'Rider profile not found' });
    }

    return res.json(riderProfile);
  } catch (error) {
    return next(error);
  }
};

export const getDriverProfile = async (req, res, next) => {
  try {
    const { DriverProfile, User, Vehicle } = req.app.get('models');
    const driverProfile = await DriverProfile.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user' },
        { model: Vehicle, as: 'vehicles' }
      ]
    });

    if (!driverProfile) {
      return res.status(404).json({ message: 'Driver profile not found' });
    }

    return res.json(driverProfile);
  } catch (error) {
    return next(error);
  }
};

export const getAdminProfile = async (req, res, next) => {
  try {
    const { AdminProfile, User } = req.app.get('models');
    const adminProfile = await AdminProfile.findByPk(req.params.id, {
      include: [{ model: User, as: 'user' }]
    });

    if (!adminProfile) {
      return res.status(404).json({ message: 'Admin profile not found' });
    }

    return res.json(adminProfile);
  } catch (error) {
    return next(error);
  }
};

export const updateDriverProfile = async (req, res, next) => {
  try {
    const { DriverProfile } = req.app.get('models');
    const driverProfile = await DriverProfile.findByPk(req.params.id);

    if (!driverProfile) {
      return res.status(404).json({ message: 'Driver profile not found' });
    }

    await driverProfile.update(req.body);
    return res.json({ ok: true, driverProfile });
  } catch (error) {
    return next(error);
  }
};

export const updateRiderProfile = async (req, res, next) => {
  try {
    const { RiderProfile } = req.app.get('models');
    const riderProfile = await RiderProfile.findByPk(req.params.id);

    if (!riderProfile) {
      return res.status(404).json({ message: 'Rider profile not found' });
    }

    await riderProfile.update(req.body);
    return res.json({ ok: true, riderProfile });
  } catch (error) {
    return next(error);
  }
};
