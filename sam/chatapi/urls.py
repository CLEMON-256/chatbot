from django.urls import path
from . import views

urlpatterns = [
    path('api/process_prompt/', views.process_prompt, name='process_prompt'),
]