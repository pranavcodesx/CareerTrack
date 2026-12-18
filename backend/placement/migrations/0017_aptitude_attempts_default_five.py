from django.db import migrations, models


def raise_two_attempt_limits(apps, schema_editor):
    AptitudeTest = apps.get_model('placement', 'AptitudeTest')
    AptitudeTest.objects.filter(max_attempts=2).update(max_attempts=5)


class Migration(migrations.Migration):

    dependencies = [
        ('placement', '0016_alter_student_department'),
    ]

    operations = [
        migrations.RunPython(raise_two_attempt_limits, migrations.RunPython.noop),
        migrations.AlterField(
            model_name='aptitudetest',
            name='max_attempts',
            field=models.PositiveIntegerField(default=5),
        ),
    ]
