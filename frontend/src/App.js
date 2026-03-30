import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Switch } from 'react-router-dom';
import Home from './Home';
import Quiz from './Quiz';
import Results from './Results';
import History from './History';

const App = () => {
    return (
        <Router>
            <Switch>
                <Route path='/' exact component={Home} />
                <Route path='/quiz/:id' component={Quiz} />
                <Route path='/results' component={Results} />
                <Route path='/history' component={History} />
            </Switch>
        </Router>
    );
};

export default App;