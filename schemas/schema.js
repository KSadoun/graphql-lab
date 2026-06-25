import { GraphQLSchema, GraphQLObjectType, GraphQLString, GraphQLFloat, GraphQLList, GraphQLID, GraphQLError } from "graphql";
import { User, Company } from "../database/models.js";

const companyType = new GraphQLObjectType({
    name: "company",
    fields: {
        id: { type: GraphQLID },
        name: { type: GraphQLString },
        address: { type: GraphQLString },
    }
});

const userType = new GraphQLObjectType({
    name: "user",
    fields: {
        id: { type: GraphQLID },
        name: { type: GraphQLString },
        email: { type: GraphQLString },
        age: { type: GraphQLFloat },
        company: {
            type: companyType,
            resolve: async (parent, args, context) => {
                const companyLoader = context.companyLoader;
                if (!parent.company) {
                    return null;
                }
                return await companyLoader.load(parent.company);
            }
        },
    }
});

const schema = new GraphQLSchema({
    query: new GraphQLObjectType({
        name: "query_test",
        fields: {
            // read users
            users: {
                type: new GraphQLList(userType),
                resolve: async () => {
                    return await User.find();
                }
            },
            // read user by id
            user: {
                type: userType,
                args: { id: { type: GraphQLID } },
                resolve: async (parent, args) => {
                    const user = await User.findById(args.id);
                    if (!user) {
                        throw new GraphQLError("User not found");
                    }
                    return user;
                }
            },
            // read all companies
            companies: {
                type: new GraphQLList(companyType),
                resolve: async () => {
                    return await Company.find();
                }
            },
            // read company by id
            company: {
                type: companyType,
                args: { id: { type: GraphQLID } },
                resolve: async (parent, args) => {
                    const company = await Company.findById(args.id);
                    if (!company) {
                        throw new GraphQLError("Company not found");
                    }
                    return company;
                }
            },
        }
    }),
    mutation: new GraphQLObjectType({
        name: "mutation_test",
        fields: {
            // create user
            createUser: {
                type: userType,
                args: { 
                    name: { type: GraphQLString }, 
                    email: { type: GraphQLString }, 
                    age: { type: GraphQLFloat }, 
                    company: { type: GraphQLID } 
                },
                resolve: async (parent, args) => {
                    if (args.company) {
                        const company = await Company.findById(args.company);
                        if (!company) {
                            throw new GraphQLError("Company not found");
                        }
                    }
                    return await User.create(args);
                }
            },
            
            // updaete User
            updateUser: {
                type: userType,
                args: {
                    id: { type: GraphQLID, required: true },
                    name: { type: GraphQLString },
                    email: { type: GraphQLString },
                    age: { type: GraphQLFloat },
                    company: { type: GraphQLID }
                },
                resolve: async (parent, args) => {
                    const { id, ...updateData } = args;
                    
                    // Check if user exists
                    const existingUser = await User.findById(id);
                    if (!existingUser) {
                        throw new GraphQLError("User not found");
                    }
                    
                    // If updating company, verify it exists
                    if (updateData.company) {
                        const company = await Company.findById(updateData.company);
                        if (!company) {
                            throw new GraphQLError("Company not found");
                        }
                    }
                    
                    Object.keys(updateData).forEach(key => 
                        updateData[key] === undefined && delete updateData[key]
                    );
                    
                    const updatedUser = await User.findByIdAndUpdate(
                        id,
                        updateData,
                        { new: true, runValidators: true }
                    );
                    
                    return updatedUser;
                }
            },
            
            // delete User
            deleteUser: {
                type: GraphQLString, 
                args: { 
                    id: { type: GraphQLID, required: true } 
                },
                resolve: async (parent, args) => {
                    const deletedUser = await User.findByIdAndDelete(args.id);
                    if (!deletedUser) {
                        throw new GraphQLError("User not found");
                    }
                    return `User with ID ${args.id} deleted successfully`;
                }
            },
            
            // create Company
            createCompany: {
                type: companyType,
                args: { 
                    name: { type: GraphQLString, required: true }, 
                    address: { type: GraphQLString } 
                },
                resolve: async (parent, args) => {
                    return await Company.create(args);
                }
            },
            
            // update company
            updateCompany: {
                type: companyType,
                args: {
                    id: { type: GraphQLID, required: true },
                    name: { type: GraphQLString },
                    address: { type: GraphQLString }
                },
                resolve: async (parent, args) => {
                    const { id, ...updateData } = args;
                    
                    const existingCompany = await Company.findById(id);
                    if (!existingCompany) {
                        throw new GraphQLError("Company not found");
                    }
                    
                    // Remove undefined values
                    Object.keys(updateData).forEach(key => 
                        updateData[key] === undefined && delete updateData[key]
                    );
                    
                    const updatedCompany = await Company.findByIdAndUpdate(
                        id,
                        updateData,
                        { new: true, runValidators: true }
                    );
                    
                    return updatedCompany;
                }
            },
            
            // delete Company 
            deleteCompany: {
                type: GraphQLString,
                args: { 
                    id: { type: GraphQLID, required: true },
                },
                resolve: async (parent, args) => {
                    const company = await Company.findByIdAndDelete(args.id);
                    if (!company) {
                        throw new GraphQLError("Company not found");
                    }
                    return `Company with ID ${args.id} deleted successfully`;
                }
            }
        }
    })
});

export default schema;