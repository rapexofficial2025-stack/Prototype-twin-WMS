from django.urls import path

from apps.stock.views import ReceiveLineView, StockLedgerListView, TagScanView, TagSearchView, WithdrawView

urlpatterns = [
    path('ledger/', StockLedgerListView.as_view(), name='stock-ledger'),
    path('receive/', ReceiveLineView.as_view(), name='stock-receive'),
    path('tags/', TagSearchView.as_view(), name='tag-search'),
    path('tags/<str:tag_no>/scan/', TagScanView.as_view(), name='tag-scan'),
    path('withdraw/', WithdrawView.as_view(), name='stock-withdraw'),
]
