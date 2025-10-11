"""
Service untuk kalkulasi pembagian hasil proyek
"""
from typing import List, Dict
from decimal import Decimal


def calculate_payout(
    total_value: int,
    members: List[Dict],
    fee_percent: float = 0.10
) -> Dict:
    """
    Menghitung pembagian hasil berdasarkan bobot kontribusi.
    
    Args:
        total_value: Total nilai proyek (integer, dalam Rupiah)
        members: List of dicts dengan keys: 'id', 'name', 'weight'
        fee_percent: Persentase fee untuk Kas ORDERS (default 10%)
    
    Returns:
        Dict dengan keys: 'fee', 'net', 'lines', 'kas_line'
        
    Raises:
        ValueError: Jika total_weight <= 0 atau total_value < 0
    """
    if total_value < 0:
        raise ValueError("Total value tidak boleh negatif")
    
    if not members:
        raise ValueError("Minimal harus ada 1 member")
    
    total_value = int(total_value)
    fee = round(total_value * fee_percent)
    net = total_value - fee
    
    total_weight = sum(m['weight'] for m in members)
    if total_weight <= 0:
        raise ValueError("Total weight harus lebih dari 0")
    
    # Hitung share per member (bulat ke bawah)
    raw_shares = []
    for m in members:
        share_exact = (m['weight'] / total_weight) * net
        share_int = int(share_exact)
        raw_shares.append({
            'member_id': m.get('id'),
            'name': m.get('name'),
            'weight': m['weight'],
            'raw': share_exact,
            'amount': share_int
        })
    
    # Hitung sisa dan distribusikan ke member dengan weight tertinggi
    allocated = sum(r['amount'] for r in raw_shares)
    remainder = net - allocated
    
    # Sort by weight descending, then by raw share descending
    sorted_shares = sorted(
        raw_shares, 
        key=lambda x: (-x['weight'], -x['raw'])
    )
    
    # Distribute remainder 1 rupiah at a time
    i = 0
    while remainder > 0:
        sorted_shares[i % len(sorted_shares)]['amount'] += 1
        remainder -= 1
        i += 1
    
    lines = [
        {
            'member_id': r['member_id'],
            'name': r['name'],
            'weight': r['weight'],
            'amount': r['amount']
        }
        for r in sorted_shares
    ]
    
    # Line untuk Kas ORDERS
    kas_line = {
        'member_id': None,
        'name': 'Kas ORDERS',
        'weight': fee_percent,
        'amount': fee,
        'is_kas_orders': True
    }
    
    return {
        'total_value': total_value,
        'fee': fee,
        'fee_percent': fee_percent,
        'net': net,
        'lines': lines,
        'kas_line': kas_line
    }


def validate_project_members(members: List[Dict]) -> tuple:
    """
    Validasi data members untuk proyek.
    
    Returns:
        (is_valid: bool, errors: List[str])
    """
    errors = []
    
    if not members:
        errors.append("Minimal harus ada 1 member")
        return False, errors
    
    member_ids = []
    for idx, m in enumerate(members):
        if 'weight' not in m:
            errors.append(f"Member index {idx}: missing 'weight'")
        elif m['weight'] <= 0:
            errors.append(f"Member {m.get('name', idx)}: weight harus > 0")
        
        if 'id' in m:
            if m['id'] in member_ids:
                errors.append(f"Duplicate member_id: {m['id']}")
            member_ids.append(m['id'])
    
    total_weight = sum(m.get('weight', 0) for m in members)
    if total_weight <= 0:
        errors.append("Total weight harus > 0")
    
    return len(errors) == 0, errors


def calculate_kas_balance(transactions: List[Dict]) -> int:
    """
    Menghitung saldo kas ORDERS dari list transaksi.
    
    Args:
        transactions: List of dicts dengan keys: 'type' ('in'/'out'), 'amount'
    
    Returns:
        Balance (integer)
    """
    balance = 0
    for t in transactions:
        if t['type'] == 'in':
            balance += t['amount']
        elif t['type'] == 'out':
            balance -= t['amount']
    return balance
