import mongoose from 'mongoose';

const connectDB = async () => {
    const mongoUri = process.env.MONGO_URI;
    const localUri = process.env.LOCAL_MONGO_URI || 'mongodb://127.0.0.1:27017/yt_chat_db';

    if (!mongoUri && !localUri) {
        console.error('No MONGO_URI or LOCAL_MONGO_URI set in .env');
        return;
    }

    // Try primary (Atlas) URI first
    if (mongoUri) {
        try {
            const isSrv = mongoUri.startsWith('mongodb+srv://');
            const options = {
                serverSelectionTimeoutMS: 10000,
                socketTimeoutMS: 45000,
            };
            if (isSrv) options.tls = true;

            await mongoose.connect(mongoUri, options);
            console.log('Connected to MongoDB (Atlas)');
            return;
        } catch (error) {
            console.warn('Atlas connection failed:', error?.message || error);
            console.log('Falling back to local MongoDB...');
        }
    }

    // Fallback to local MongoDB
    try {
        await mongoose.connect(localUri, {
            serverSelectionTimeoutMS: 10000,
            socketTimeoutMS: 45000,
        });
        console.log('Connected to MongoDB (Local)');
    } catch (error) {
        console.error('Local MongoDB connection also failed:', error?.message || error);
        console.error('The app will start but DB operations will fail.');
    }
};

export default connectDB;