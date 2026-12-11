package com.nutrifact.service;

import com.nutrifact.entity.HealthProfile;
import org.springframework.stereotype.Service;

@Service
public class HealthCalculationService {

    public void computeAndApplyTargets(HealthProfile p) {
        Double weight = p.getWeightKg();
        Double heightCm = p.getHeightCm();
        Integer age = p.getAge();

        if (weight != null && heightCm != null && weight > 0 && heightCm > 0) {
            double hM = heightCm / 100.0;
            double bmi = Math.round((weight / (hM * hM)) * 10.0) / 10.0;
            p.setBmi(bmi);

            // Mifflin-St Jeor applies to adults (age >= 18)
            if (age != null && age >= 18) {
                double s = "MALE".equalsIgnoreCase(p.getGender()) ? 5.0
                         : "FEMALE".equalsIgnoreCase(p.getGender()) ? -161.0
                         : -78.0;
                double bmr = (10.0 * weight) + (6.25 * heightCm) - (5.0 * age) + s;
                p.setBmr((double) Math.round(bmr));

                double mult = switch (p.getActivityLevel() != null ? p.getActivityLevel().toUpperCase() : "MODERATE") {
                    case "SEDENTARY" -> 1.2;
                    case "LIGHT" -> 1.375;
                    case "ACTIVE" -> 1.725;
                    default -> 1.55;
                };
                int tdee = (int) Math.round(bmr * mult);
                p.setDailyCalorieTarget(tdee);

                // Balanced macro reference: 20% protein, 50% carbs, 30% fat
                p.setProteinTargetG((double) Math.round((tdee * 0.20) / 4.0));
                p.setCarbsTargetG((double) Math.round((tdee * 0.50) / 4.0));
                p.setFatTargetG((double) Math.round((tdee * 0.30) / 9.0));
                p.setFibreTargetG(Math.max(25.0, Math.round((tdee / 1000.0) * 14.0)));
            } else {
                // Non-adult or missing age: avoid adult Mifflin-St Jeor equation
                p.setBmr(null);
                p.setDailyCalorieTarget(null);
                p.setProteinTargetG(null);
                p.setCarbsTargetG(null);
                p.setFatTargetG(null);
                p.setFibreTargetG(null);
            }
        }
    }
}
