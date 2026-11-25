import { LucideIcon } from "lucide-react";

  export type UserRole ='Admin'|'User'|'Branch-manager'
export interface ISidebar{
    role:UserRole;

}
export interface Imenu{
    name:string
    href:string
    icon:LucideIcon
}