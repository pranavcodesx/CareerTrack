"""One server for everything:  /api/ (backend)  /  (student portal)  /admin-panel/ (admin panel)  /recruiter-portal/ (recruiters)."""
from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.http import Http404
from django.views.static import serve


def media(request, path, document_root):
    """Serve uploaded files, except offer letters, which are private and only available through the API."""
    if path.startswith('offers/'):
        raise Http404
    return serve(request, path, document_root=document_root)


def frontend(request, path='', root=None):
    """Serve a static front-end folder (index.html for folders)."""
    if not path or path.endswith('/'):
        path += 'index.html'
    response = serve(request, path, document_root=root)
    if settings.DEBUG:
        response['Cache-Control'] = 'no-store'
    return response


urlpatterns = [
    path('api/', include('placement.urls')),
    path('django-admin/', admin.site.urls),
    re_path(r'^media/(?P<path>.*)$', media, {'document_root': settings.MEDIA_ROOT}),
    path('recruiter-portal/', frontend, {'root': settings.RECRUITER_DIR}),
    re_path(r'^recruiter-portal/(?P<path>.+)$', frontend, {'root': settings.RECRUITER_DIR}),
    path('admin-panel/', frontend, {'root': settings.ADMIN_DIR}),
    re_path(r'^admin-panel/(?P<path>.+)$', frontend, {'root': settings.ADMIN_DIR}),
    re_path(r'^(?P<path>.*)$', frontend, {'root': settings.STUDENT_DIR}),
]
