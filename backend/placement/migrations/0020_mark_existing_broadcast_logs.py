from django.db import migrations


def mark_existing_broadcast_logs(apps, schema_editor):
    MessageLog = apps.get_model('placement', 'MessageLog')
    Notification = apps.get_model('placement', 'Notification')
    alias = schema_editor.connection.alias

    announcements = Notification.objects.using(alias).filter(kind='announcement').values_list('student_id', 'text').distinct()
    for student_id, text in announcements.iterator():
        MessageLog.objects.using(alias).filter(
            student_id=student_id,
            body__in=(text, f'CareerTrack: {text}'),
        ).update(is_broadcast=True)


class Migration(migrations.Migration):

    dependencies = [
        ('placement', '0019_messagelog_broadcast'),
    ]

    operations = [
        migrations.RunPython(mark_existing_broadcast_logs, migrations.RunPython.noop),
    ]
