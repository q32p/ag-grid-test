import { Navigate, Route, Routes } from 'react-router-dom';
import './App.scss';
import { PageStats } from '@/components/pages/PageStats';

function App() {
    return (
        <Routes>
            <Route path='/' element={<Navigate to='/stats' />} />
            <Route path='/stats' element={<PageStats />} />
        </Routes>
    );
}

export default App;
