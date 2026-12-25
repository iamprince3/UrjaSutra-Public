# Deterministic Calculation Engine
from decimal import Decimal

class CalculationEngine:
    @staticmethod
    def calculate_demand_charge(demand_kva: Decimal, rate: Decimal) -> Decimal:
        return demand_kva * rate

    @staticmethod
    def calculate_energy_charge(consumption_kwh: Decimal, rate: Decimal) -> Decimal:
        return consumption_kwh * rate
        
    @staticmethod
    def calculate_pf_penalty(pf: Decimal, energy_charge: Decimal) -> Decimal:
        if pf < Decimal('0.90'):
            # Example penalty logic
            return energy_charge * Decimal('0.02')
        return Decimal('0')
