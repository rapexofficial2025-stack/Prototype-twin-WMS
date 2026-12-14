import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ['DJANGO_SETTINGS_MODULE'] = 'config.settings'
os.environ['DATABASE_URL'] = 'sqlite:///./smoketest.sqlite3'
os.environ['DJANGO_ALLOWED_HOSTS'] = 'testserver,localhost'
import django
django.setup()
from django.test import Client
from django.core.management import call_command
call_command('migrate', verbosity=0)
c = Client()

resp = c.post('/api/stock/receive/', data={
    'customerName': "Jenny's Carenderia", 'itemName': 'Frozen Chicken', 'batch': 'B9999',
    'productionDate': '2026-06-01', 'expirationDate': '2027-06-01', 'packaging': 'Box',
    'quantity': '40', 'avgWeight': '18', 'locationCode': 'RM1-CO4-LA-D1',
}, content_type='application/json')
print('RECEIVE STATUS', resp.status_code)
tag_no = resp.json()['tagNo']
print('TAG', tag_no)

resp = c.get('/api/stock/tags/', {'search': 'chicken'})
print('SEARCH STATUS', resp.status_code, resp.json())

resp = c.post('/api/stock/withdraw/', data={'tagNo': tag_no, 'quantity': '15'}, content_type='application/json')
print('WITHDRAW STATUS', resp.status_code, resp.json())

resp = c.post('/api/stock/withdraw/', data={'tagNo': tag_no, 'quantity': '999'}, content_type='application/json')
print('OVER-WITHDRAW STATUS', resp.status_code, resp.json())

resp = c.post('/api/stock/withdraw/', data={'tagNo': tag_no, 'quantity': '25'}, content_type='application/json')
print('FINAL WITHDRAW STATUS', resp.status_code, resp.json())

resp = c.get('/api/stock/tags/', {'search': 'chicken'})
print('SEARCH AFTER FULL WITHDRAW', resp.status_code, resp.json())

resp = c.get('/api/stock/ledger/')
import json
print('LEDGER COUNT', resp.json()['count'])
for e in resp.json()['results']:
    print(' -', e['documentNo'], e['type'], e['quantity'], e['runningBalance'])

from apps.warehouse.models import Location
for l in Location.objects.all():
    print('LOCATION', l.location_code, 'status=', l.status)
from apps.stock.models import Tag as TagModel
for t in TagModel.objects.all():
    print('TAG', t.tag_no, 'qty=', t.quantity, 'status=', t.status)
