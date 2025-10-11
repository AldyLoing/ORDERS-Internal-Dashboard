import pytest
from core.services import calculate_payout, validate_project_members, calculate_kas_balance


class TestCalculatePayout:
    """Test suite untuk fungsi calculate_payout"""
    
    def test_basic_calculation_equal_weights(self):
        """Test pembagian dengan bobot sama"""
        members = [
            {'id': 1, 'name': 'Aldy', 'weight': 1.0},
            {'id': 2, 'name': 'Kevin', 'weight': 1.0},
        ]
        result = calculate_payout(10000, members, fee_percent=0.10)
        
        assert result['fee'] == 1000
        assert result['net'] == 9000
        assert len(result['lines']) == 2
        
        # Kedua member dapat share yang sama
        total_member_amount = sum(line['amount'] for line in result['lines'])
        assert total_member_amount == 9000
        
    def test_different_weights(self):
        """Test pembagian dengan bobot berbeda"""
        members = [
            {'id': 1, 'name': 'Aldy', 'weight': 1.0},
            {'id': 2, 'name': 'Kevin', 'weight': 1.0},
            {'id': 3, 'name': 'Owen', 'weight': 0.5},
        ]
        result = calculate_payout(25000, members, fee_percent=0.10)
        
        assert result['fee'] == 2500
        assert result['net'] == 22500
        
        # Total alokasi harus sama dengan net
        total_allocated = sum(line['amount'] for line in result['lines'])
        assert total_allocated == 22500
        
    def test_remainder_distribution(self):
        """Test distribusi sisa pembulatan"""
        members = [
            {'id': 1, 'name': 'A', 'weight': 1.0},
            {'id': 2, 'name': 'B', 'weight': 1.0},
            {'id': 3, 'name': 'C', 'weight': 1.0},
        ]
        # 10000 - 10% = 9000, dibagi 3 = 3000 per orang (tidak ada sisa)
        result = calculate_payout(10000, members, fee_percent=0.10)
        
        total_allocated = sum(line['amount'] for line in result['lines'])
        assert total_allocated == result['net']
        
    def test_kas_orders_line(self):
        """Test line untuk Kas ORDERS"""
        members = [{'id': 1, 'name': 'Test', 'weight': 1.0}]
        result = calculate_payout(10000, members, fee_percent=0.10)
        
        kas_line = result['kas_line']
        assert kas_line['amount'] == 1000
        assert kas_line['is_kas_orders'] is True
        assert kas_line['member_id'] is None
        
    def test_zero_total_value(self):
        """Test dengan total value = 0"""
        members = [{'id': 1, 'name': 'Test', 'weight': 1.0}]
        result = calculate_payout(0, members, fee_percent=0.10)
        
        assert result['fee'] == 0
        assert result['net'] == 0
        assert all(line['amount'] == 0 for line in result['lines'])
        
    def test_negative_total_value_raises_error(self):
        """Test dengan total value negatif (harus error)"""
        members = [{'id': 1, 'name': 'Test', 'weight': 1.0}]
        
        with pytest.raises(ValueError, match="tidak boleh negatif"):
            calculate_payout(-1000, members)
            
    def test_zero_total_weight_raises_error(self):
        """Test dengan total weight = 0 (harus error)"""
        members = [{'id': 1, 'name': 'Test', 'weight': 0}]
        
        with pytest.raises(ValueError, match="harus lebih dari 0"):
            calculate_payout(10000, members)
            
    def test_empty_members_raises_error(self):
        """Test tanpa members (harus error)"""
        with pytest.raises(ValueError, match="Minimal harus ada 1"):
            calculate_payout(10000, [])


class TestValidateProjectMembers:
    """Test suite untuk validate_project_members"""
    
    def test_valid_members(self):
        """Test dengan data valid"""
        members = [
            {'id': 1, 'name': 'A', 'weight': 1.0},
            {'id': 2, 'name': 'B', 'weight': 0.5},
        ]
        is_valid, errors = validate_project_members(members)
        assert is_valid is True
        assert len(errors) == 0
        
    def test_empty_members(self):
        """Test dengan members kosong"""
        is_valid, errors = validate_project_members([])
        assert is_valid is False
        assert "Minimal harus ada 1" in errors[0]
        
    def test_negative_weight(self):
        """Test dengan weight negatif"""
        members = [{'id': 1, 'name': 'A', 'weight': -1.0}]
        is_valid, errors = validate_project_members(members)
        assert is_valid is False
        
    def test_duplicate_member_ids(self):
        """Test dengan member_id duplikat"""
        members = [
            {'id': 1, 'name': 'A', 'weight': 1.0},
            {'id': 1, 'name': 'B', 'weight': 0.5},
        ]
        is_valid, errors = validate_project_members(members)
        assert is_valid is False
        assert any("Duplicate" in e for e in errors)


class TestCalculateKasBalance:
    """Test suite untuk calculate_kas_balance"""
    
    def test_empty_transactions(self):
        """Test dengan transaksi kosong"""
        balance = calculate_kas_balance([])
        assert balance == 0
        
    def test_income_only(self):
        """Test dengan pemasukan saja"""
        transactions = [
            {'type': 'in', 'amount': 1000},
            {'type': 'in', 'amount': 2000},
        ]
        balance = calculate_kas_balance(transactions)
        assert balance == 3000
        
    def test_mixed_transactions(self):
        """Test dengan pemasukan dan pengeluaran"""
        transactions = [
            {'type': 'in', 'amount': 5000},
            {'type': 'out', 'amount': 2000},
            {'type': 'in', 'amount': 1000},
            {'type': 'out', 'amount': 500},
        ]
        balance = calculate_kas_balance(transactions)
        assert balance == 3500
        
    def test_negative_balance(self):
        """Test yang menghasilkan balance negatif"""
        transactions = [
            {'type': 'in', 'amount': 1000},
            {'type': 'out', 'amount': 2000},
        ]
        balance = calculate_kas_balance(transactions)
        assert balance == -1000
