// country.controller.js

export const listCountries = async (req, res, next) => {
  try {
    const { Country } = req.app.get('models');
    const countries = await Country.findAll();
    return res.json(countries);
  } catch (error) {
    return next(error);
  }
};

export const createCountry = async (req, res, next) => {
  try {
    const { Country } = req.app.get('models');
    const {
      name,
      iso2,
      dialCode,
      emergencyNumber,
      defaultGeoFenceKm = 10,
      offerWindowMinutes = 10
    } = req.body;

    // تحقق من الحقول المطلوبة
    if (!name || !iso2 || !dialCode || !emergencyNumber) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // تحقق إذا الدولة موجودة مسبقًا
    const existing = await Country.findOne({ where: { iso2 } });
    if (existing) {
      return res.status(400).json({ message: 'Country already exists' });
    }

    // إنشاء الدولة
    const country = await Country.create({
      name,
      iso2,
      dialCode,
      emergencyNumber,
      defaultGeoFenceKm,
      offerWindowMinutes
    });

    return res.json({ ok: true, country });
  } catch (error) {
    return next(error);
  }
};
