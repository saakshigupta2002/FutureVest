import unittest
import time
from backend.app import create_app
from backend.models import db, User

class TestDatabaseInteractions(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        app = create_app(
            testing=True,
            config_override={
                'SQLALCHEMY_DATABASE_URI': 'sqlite:///:memory:',
                'WTF_CSRF_ENABLED': False,
            }
        )
        app.config['TESTING'] = True
        app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
        cls.app = app

    def setUp(self):
        self.app_context = self.app.app_context()
        self.app_context.push()
        db.drop_all()
        db.create_all()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.app_context.pop()

    def make_user(self, username, email, password):
        user = User(username=username, email=email)
        user.set_password(password)
        return user

    def test_connection(self):
        self.assertIsNotNone(db.session)

    def test_query_performance(self):
        user = self.make_user('testuser', 'test@example.com', 'test')
        db.session.add(user)
        db.session.commit()
        start_time = time.time()
        result = User.query.all()
        duration = time.time() - start_time
        self.assertLess(duration, 1)
        self.assertTrue(result)

    def test_data_integrity(self):
        user = self.make_user('testuser', 'test@example.com', 'test')
        db.session.add(user)
        db.session.commit()
        result = User.query.filter_by(email='test@example.com').first()
        self.assertEqual(result.username, 'testuser')
        self.assertTrue(result.check_password('test'))

    def test_transaction_reliability(self):
        user = self.make_user('rollbackuser', 'rollback@example.com', 'test')
        db.session.add(user)
        db.session.flush()
        db.session.rollback()
        result = User.query.filter_by(email='rollback@example.com').first()
        self.assertIsNone(result)

    def test_concurrent_access(self):
        from sqlalchemy.orm import sessionmaker
        Session = sessionmaker(bind=db.engine)
        session1 = Session()
        session2 = Session()
        user1 = User(username='user1', email='user1@example.com')
        user1.set_password('test')
        user2 = User(username='user2', email='user2@example.com')
        user2.set_password('test')
        session1.add(user1)
        session2.add(user2)
        session1.commit()
        session2.commit()
        users = User.query.all()
        self.assertEqual(len(users), 2)

if __name__ == '__main__':
    unittest.main()