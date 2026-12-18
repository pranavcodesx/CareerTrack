from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('placement', '0018_contactmessage_student_read'),
    ]

    operations = [
        migrations.AddField(
            model_name='messagelog',
            name='is_broadcast',
            field=models.BooleanField(default=False),
        ),
    ]
