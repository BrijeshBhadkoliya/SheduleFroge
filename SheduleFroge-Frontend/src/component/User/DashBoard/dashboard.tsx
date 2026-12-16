import {useState} from 'react';
import { Header } from '../Header/Header';
import { SideBar } from '../Sidebar/Sidebar';
export const UserDashboard = () =>{
    return (
        <>
        <Header />
        <div className='mt-[80px] ml-[90px] mr-[20px]'>
           <div className='w-full h-[780px] bg-[#fff] rounded-lg shadow-md'></div>
        </div>
        <SideBar />
        </>
    )
}